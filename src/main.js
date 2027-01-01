import { GPUInitializationError } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app-shell.css';
import { createStore } from './core/store.js';
import { loadCityManifest } from './data/city-loader.js';
import { DataWorkerClient } from './data/worker-client.js';
import { VANCOUVER_CENTER } from './domain/location.js';
import { MapController } from './map/map-controller.js';
import { createAppShell } from './ui/app-shell.js';
import { createSearch } from './ui/search.js';
import { renderNearbyInspector } from './ui/tree-inspector.js';
import { titleCase } from './ui/format.js';
import { createStatusRegion } from './ui/status-region.js';
import { createWebPlatformAdapter } from './services/platform.js';
import { svgIcon } from './ui/icons.js';

const platform = createWebPlatformAdapter();
const MICRO_KEY = 'treeways:micro-guide-dismissed';
const STATE_KEY = 'treeways:reload-state';

const store = createStore({
  city: null,
  dataStatus: 'loading',
  selectedTreeId: null,
  filters: { kind: 'all' },
  sheet: 'peek',
  location: null,
  theme: platform.getPref('theme', 'daylight'),
  route: { stops: [], version: 0 },
  error: null
});

const worker = new DataWorkerClient();
let map, shell, status, manifest;
let trails = [];
let totalCount = 0;
let activeView = 'nearby';
let activeIntent = 'all';
let inventoryMode = 'highlights';
let fullInventoryLoaded = false;
let inventoryLoad = null;
let selectedTreeId = null;
let activeWalkPlan = null;
let isCustomizingWalk = false;
let treeReadCount = 0;
let nearbySeq = 0;

// Lazy module caches
let fieldGuideMod, walkPanelMod, walkDomainMod, trailMod, a2hsMod, onboardingMod;
const loadFieldGuide = () => (fieldGuideMod ??= import('./ui/field-guide-panel.js'));
const loadWalkPanel = () => (walkPanelMod ??= import('./ui/walk-panel.js'));
const loadWalkDomain = () => (walkDomainMod ??= import('./domain/walk-plan.js'));
const loadTrailUi = () => (trailMod ??= import('./ui/trail-browser.js'));
const loadA2hsUi = () => (a2hsMod ??= import('./ui/a2hs-coach.js'));
const loadOnboarding = () => (onboardingMod ??= import('./ui/onboarding-guide.js'));

async function start() {
  shell = createAppShell();
  document.body.replaceChildren(shell.app);
  const theme = store.getState().theme;
  applyTheme(theme);
  status = createStatusRegion();
  shell.app.append(status.element);
  shell.inspector.innerHTML = '<section class="loading-state" role="status"><p class="section-label">Treeways · Vancouver</p><h1>Loading canopy</h1><div class="loading-line"></div><div class="loading-line short"></div></section>';

  const online = platform.watchConnectivity(isOnline => {
    shell.offlineNotice.hidden = isOnline;
    shell.offlineNotice.textContent = isOnline ? '' : 'You are offline. Showing saved tree data.';
    if (!isOnline) status.announce('You are offline. Showing saved tree data.');
  });
  shell.offlineNotice.hidden = online.isOnline();
  shell.offlineNotice.textContent = online.isOnline() ? '' : 'You are offline. Showing saved tree data.';

  platform.installCoach.init();
  if (platform.getDisplayMode() === 'standalone') {
    shell.a2hsMenuBtn.hidden = true;
    void platform.requestPersistentStorage();
  }
  platform.swUpdates.onUpdateWaiting(() => { shell.swUpdatePill.hidden = false; });
  shell.swReloadBtn.addEventListener('click', () => {
    try { sessionStorage.setItem(STATE_KEY, JSON.stringify({ selectedTreeId, activeIntent, center: map?.getCenter?.() ?? null })); } catch {}
    platform.swUpdates.applyWaitingUpdate();
  });

  manifest = await loadCityManifest('vancouver');
  const initialPack = await worker.loadCity(manifest.data.highlightsPack);
  totalCount = initialPack.count;
  trails = initialPack.trails ?? [];
  store.dispatch({ type: 'CITY_LOADED', city: manifest });

  try {
    map = new MapController(shell.map, {
      theme,
      onSelect: id => void selectTree(id),
      onStopSelect: stopId => void handleMapStopSelect(stopId),
      onMove: () => { if (activeView === 'nearby') void renderNearby(); }
    });
  } catch (error) {
    if (!(error instanceof GPUInitializationError)) throw error;
    shell.map.hidden = true;
    shell.sheet.element.querySelector('.sheet-map-button')?.remove();
    const notice = document.createElement('p');
    notice.className = 'map-unavailable-notice';
    notice.textContent = 'The map needs WebGL2, which is unavailable in this browser. You can still search trees and browse trails.';
    shell.inspector.before(notice);
    shell.sheet.setState('full');
  }

  await refreshMapSlice();
  updateInventoryToggle();

  const search = createSearch({
    search: query => worker.search(query, 12),
    onSelect: tree => void selectTree(tree.id)
  });
  shell.searchSlot.append(search);
  shell.actionsSlot.append(createLocationButton(), shell.overflowBtn);

  shell.guideMenuBtn.addEventListener('click', () => { closeOverflow(); void openOnboardingGuide(); });
  shell.themeMenuBtn.addEventListener('click', () => {
    closeOverflow();
    const next = document.documentElement.dataset.theme === 'dusk' ? 'daylight' : 'dusk';
    applyTheme(next);
    platform.setPref('theme', next);
  });
  shell.a2hsMenuBtn.addEventListener('click', () => { closeOverflow(); void openA2hsCoach(); });
  shell.sourcesMenuBtn.addEventListener('click', async () => {
    closeOverflow();
    activeView = 'sources';
    shell.sheet.setState('full');
    const mod = await loadFieldGuide();
    mod.renderSourceInfo(shell.inspector, manifest, () => { shell.sheet.setState('peek'); void renderNearby(); });
  });

  if (!platform.getPref(MICRO_KEY, '')) {
    shell.microGuide.hidden = false;
    shell.microGuideOpen.addEventListener('click', () => void openOnboardingGuide());
    shell.microClose.addEventListener('click', dismissMicroGuide);
  }

  shell.map.addEventListener('pointerdown', () => {
    if (matchMedia('(max-width: 767px)').matches) shell.sheet.setState('map');
  }, { passive: true });
  shell.inventoryToggle.addEventListener('click', () => void toggleInventoryMode());
  shell.sheet.onClose(clearSelection);
  shell.routeCapsule.addEventListener('click', () => void openActiveWalk());
  shell.routeCapsuleClear.addEventListener('click', clearWalk);

  try {
    const saved = JSON.parse(sessionStorage.getItem(STATE_KEY) || 'null');
    if (saved) {
      sessionStorage.removeItem(STATE_KEY);
      if (saved.activeIntent) activeIntent = saved.activeIntent;
      if (saved.selectedTreeId) await selectTree(saved.selectedTreeId);
    }
  } catch {}

  if (activeView === 'nearby') await renderNearby();
  updateRouteCapsule();
  status.announce(`${totalCount} tree highlights loaded for Vancouver. Filter and search run offline on this pack.`);
}

function dismissMicroGuide() {
  shell.microGuide.hidden = true;
  platform.setPref(MICRO_KEY, '1');
}

function closeOverflow() {
  shell.overflowMenu.hidden = true;
  shell.overflowBtn.setAttribute('aria-expanded', 'false');
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  platform.setSystemThemeColor(theme);
  map?.setTheme(theme);
  if (shell?.themeMenuBtn) {
    shell.themeMenuBtn.textContent = theme === 'dusk' ? 'Use daylight theme' : 'Use dusk theme';
  }
}

function createLocationButton() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'pill-button';
  const label = document.createElement('span');
  label.className = 'label-long';
  label.textContent = 'Near me';
  button.append(svgIcon('locate'), label);
  button.setAttribute('aria-label', 'Find trees near my location');
  button.addEventListener('click', async () => {
    button.disabled = true;
    status.announce('Requesting your location to sort nearby trees.');
    const location = await platform.getLocation().catch(() => null);
    button.disabled = false;
    store.dispatch({ type: 'SET_LOCATION', location });
    map?.setLocation(location);
    if (location) {
      label.textContent = 'Recenter';
      status.announce('Location found. Nearby trees are now sorted from your position.');
    } else {
      label.textContent = 'Near me';
      status.announce('Location is unavailable. Trees remain sorted from the map centre.');
    }
    if (activeView === 'nearby') await renderNearby();
    else if (activeView === 'tree' && selectedTreeId) await selectTree(selectedTreeId, true);
    else if (activeView === 'walk' && activeWalkPlan) await renderActiveWalk();
  });
  return button;
}

function currentOrigin() {
  return store.getState().location ?? map?.getCenter?.() ?? VANCOUVER_CENTER;
}

function distanceOriginLabel() {
  return store.getState().location ? 'your location' : 'map centre';
}

async function refreshMapSlice() {
  if (!manifest) return;
  const slice = await worker.queryViewportFeatures(manifest.bounds, activeIntent, inventoryMode === 'all' ? 12000 : 6509);
  map?.setTrees(slice.features);
  return slice.totalMatched;
}

async function applyIntent(intentId) {
  activeIntent = intentId;
  store.dispatch({ type: 'SET_FILTERS', filters: { kind: intentId } });
  const matched = await refreshMapSlice();
  if (activeView === 'nearby') await renderNearby();
  status.announce(`${matched ?? totalCount} tree records visible. ${intentId === 'all' ? 'Filters cleared.' : 'Filters applied.'}`);
}

async function renderNearby() {
  const seq = ++nearbySeq;
  activeView = 'nearby';
  const origin = currentOrigin();
  const res = await worker.queryNearby(origin, 2000, activeIntent, 8);
  if (seq !== nearbySeq || activeView !== 'nearby') return;
  renderNearbyInspector(shell.inspector, res.items, {
    total: res.totalMatched || totalCount,
    activeIntent,
    distanceOrigin: distanceOriginLabel(),
    highlightMode: inventoryMode === 'highlights',
    onSelect: tree => void selectTree(tree.id),
    onTrails: trails.length ? () => void showTrails() : null,
    onIntentChange: id => void applyIntent(id),
    onQuickWalk: minutes => void startQuickWalk(minutes)
  });
}

async function selectTree(id, preserveSheet = false) {
  const origin = currentOrigin();
  const ctx = await worker.getTreeContext(id, origin);
  if (!ctx?.tree) return;
  selectedTreeId = String(ctx.tree.id);
  activeView = 'tree';
  store.dispatch({ type: 'SELECT_TREE', id: selectedTreeId });
  map?.select(selectedTreeId);
  shell.sheet.setSelectionActive(true);
  if (!preserveSheet) shell.sheet.setState('full');
  const mod = await loadFieldGuide();
  const routeStopIndex = (activeWalkPlan?.stops?.findIndex(s => s.id === selectedTreeId || s.memberTreeIds?.includes(selectedTreeId)) ?? -1) + 1;
  mod.renderFieldGuidePanel(shell.inspector, {
    ...ctx,
    distanceOrigin: distanceOriginLabel(),
    routeStopIndex,
    hasUnreviewedWalk: Boolean(activeWalkPlan && activeWalkPlan.origin !== 'reviewed')
  }, {
    onStartLoopHere: tree => void startQuickWalk(15, { latitude: tree.latitude, longitude: tree.longitude }),
    onAddToWalk: tree => void addTreeToWalk(tree),
    onSelectTree: nextId => void selectTree(nextId),
    onOpenTrail: trailId => {
      const trail = trails.find(t => String(t.id) === String(trailId));
      if (trail) void showTrail(trail);
    }
  });
  status.announce(`${titleCase(ctx.tree.commonName)} selected.`);
  treeReadCount += 1;
  if (!preserveSheet && treeReadCount === 3) maybeShowA2hs();
}

async function startQuickWalk(durationMinutes = 15, anchorOrigin = null) {
  dismissMicroGuide();
  const origin = anchorOrigin ?? currentOrigin();
  const plan = await worker.generateWalk(origin, { durationMinutes, intentId: activeIntent, direction: 'cw' });
  if (!plan) {
    status.announce('No trees found near this area for a walk loop. Try another mood or pan the map.');
    return;
  }
  activeWalkPlan = plan;
  isCustomizingWalk = false;
  shell.map.dataset.view = 'trail';
  map?.showWalkPlan(plan);
  updateRouteCapsule();
  await renderActiveWalk();
  status.announce(`${plan.title}: ${plan.stops.length} stops ready. Auto-suggested loop, not human reviewed.`);
  if (platform.installCoach.recordValueMilestone() === 1) maybeShowA2hs();
}

async function addTreeToWalk(tree) {
  const wd = await loadWalkDomain();
  if (!activeWalkPlan) {
    activeWalkPlan = wd.fromCustomStops([tree], { title: 'Your custom walk' });
  } else {
    activeWalkPlan = wd.appendPlanStop(activeWalkPlan, tree);
  }
  isCustomizingWalk = true;
  map?.showWalkPlan(activeWalkPlan);
  updateRouteCapsule();
  await renderActiveWalk();
  status.announce(`Stop ${activeWalkPlan.stops.length} added: ${titleCase(tree.commonName)}.`);
  if (activeWalkPlan.stops.length === 2) maybeShowA2hs();
}

async function openActiveWalk() {
  if (!activeWalkPlan) return;
  await renderActiveWalk();
}

async function renderActiveWalk() {
  if (!activeWalkPlan) return;
  activeView = 'walk';
  shell.sheet.setSelectionActive(true);
  shell.sheet.setState('half');
  const [panelMod, wd] = await Promise.all([loadWalkPanel(), loadWalkDomain()]);
  panelMod.renderWalkPanel(shell.inspector, activeWalkPlan, {
    origin: store.getState().location,
    isCustomizing: isCustomizingWalk,
    onBack: clearSelection,
    onFlip: async () => {
      activeWalkPlan = wd.flipGeneratedLoopDirection(activeWalkPlan);
      map?.showWalkPlan(activeWalkPlan);
      await renderActiveWalk();
    },
    onCustomize: async () => {
      activeWalkPlan = wd.forkAsCustomPlan(activeWalkPlan);
      isCustomizingWalk = true;
      map?.showWalkPlan(activeWalkPlan);
      updateRouteCapsule();
      await renderActiveWalk();
      status.announce('Custom copy created. Human-reviewed badge removed.');
    },
    onSelectStop: stop => {
      const id = stop.anchor?.treeId ?? stop.memberTreeIds?.[0] ?? stop.id;
      if (id) void selectTree(id);
    },
    onMove: async (index, dir) => {
      activeWalkPlan = wd.reorderPlanStop(activeWalkPlan, index, index + dir);
      map?.showWalkPlan(activeWalkPlan);
      await renderActiveWalk();
    },
    onRemove: async index => {
      activeWalkPlan = wd.removePlanStop(activeWalkPlan, index);
      if (!activeWalkPlan.stops.length) { clearWalk(); return; }
      map?.showWalkPlan(activeWalkPlan);
      updateRouteCapsule();
      await renderActiveWalk();
    },
    onClear: clearWalk
  });
}

function clearWalk() {
  activeWalkPlan = null;
  isCustomizingWalk = false;
  updateRouteCapsule();
  clearSelection();
  status.announce('Walk cleared. Showing nearby trees.');
}

function clearSelection() {
  selectedTreeId = null;
  activeView = 'nearby';
  store.dispatch({ type: 'SELECT_TREE', id: null });
  shell.map.dataset.view = 'overview';
  map?.select(null);
  if (!activeWalkPlan) map?.setRoute(null);
  shell.sheet.setSelectionActive(false);
  shell.sheet.setState('peek');
  void renderNearby();
}

async function handleMapStopSelect(stopId) {
  const stop = activeWalkPlan?.stops?.find(s => String(s.id) === String(stopId));
  const id = stop?.anchor?.treeId ?? stop?.memberTreeIds?.[0] ?? stopId;
  if (id) await selectTree(id);
}

async function showTrails() {
  const mod = await loadTrailUi();
  if (!trails.length) return;
  activeView = 'trails';
  selectedTreeId = null;
  shell.sheet.setSelectionActive(false);
  shell.sheet.setState('full');
  mod.renderTrailCatalogue(shell.inspector, trails, {
    onBack: clearSelection,
    onSelect: trail => void showTrail(trail)
  });
  status.announce(`${trails.length} Treeways trail previews available.`);
}

async function showTrail(trail) {
  const [mod, wd] = await Promise.all([loadTrailUi(), loadWalkDomain()]);
  activeView = 'trail';
  activeWalkPlan = wd.fromReviewedTrail(trail);
  isCustomizingWalk = false;
  shell.map.dataset.view = 'trail';
  map?.showWalkPlan(activeWalkPlan);
  updateRouteCapsule();
  shell.sheet.setSelectionActive(true);
  shell.sheet.setState('half');
  mod.renderTrailDetail(shell.inspector, trail, {
    onBack: () => void showTrails(),
    onStopSelect: stop => {
      const id = stop?.anchor?.treeId ?? stop?.memberTreeIds?.[0];
      if (id) void selectTree(id);
    },
    onCustomize: async () => {
      activeWalkPlan = wd.forkAsCustomPlan(activeWalkPlan);
      isCustomizingWalk = true;
      map?.showWalkPlan(activeWalkPlan);
      updateRouteCapsule();
      await renderActiveWalk();
    },
    onClear: clearWalk
  });
  status.announce(`${trail.name} selected. ${trail.clusterStops.length} tree-rich area stops.`);
}

function maybeShowA2hs() {
  if (platform.getDisplayMode() === 'standalone') return;
  if (platform.installCoach.isDismissed()) return;
  if (!platform.isIosSafari() && !platform.installCoach.canPrompt()) return;
  void openA2hsCoach();
}

async function openOnboardingGuide() {
  dismissMicroGuide();
  const mod = await loadOnboarding();
  activeView = 'guide';
  shell.sheet.setSelectionActive(true);
  shell.sheet.setState('full');
  mod.renderOnboardingGuide(shell.inspector, { onDone: clearSelection });
}

async function openA2hsCoach() {
  const mod = await loadA2hsUi();
  activeView = 'a2hs';
  shell.sheet.setSelectionActive(true);
  shell.sheet.setState('half');
  mod.renderA2hsCoach(shell.inspector, {
    isIosSafari: platform.isIosSafari(),
    canPromptInstall: platform.installCoach.canPrompt(),
    onInstall: async () => {
      await platform.installCoach.promptInstall();
      clearSelection();
    },
    onDismiss: () => { platform.installCoach.dismissForDays(14); clearSelection(); },
    onDone: () => { platform.installCoach.dismissForDays(14); clearSelection(); }
  });
}

async function toggleInventoryMode() {
  const nextMode = inventoryMode === 'highlights' ? 'all' : 'highlights';
  try {
    if (nextMode === 'all') {
      await ensureFullInventory();
    } else if (fullInventoryLoaded) {
      const pack = await worker.loadCity(manifest.data.highlightsPack);
      totalCount = pack.count;
      trails = pack.trails ?? [];
      fullInventoryLoaded = false;
    }
    inventoryMode = nextMode;
    await refreshMapSlice();
    updateInventoryToggle();
    if (activeView === 'nearby') await renderNearby();
    status.announce(nextMode === 'all' ? `${totalCount} public-tree records are now shown.` : `${totalCount} tree highlights are now shown.`);
  } catch {
    status.announce(navigator.onLine ? 'The complete public-tree inventory could not be loaded.' : 'Connect to load the complete public-tree inventory.');
  }
}

async function ensureFullInventory() {
  if (fullInventoryLoaded) return;
  if (inventoryLoad) return inventoryLoad;
  shell.inventoryToggle.disabled = true;
  shell.inventoryToggle.setAttribute('aria-busy', 'true');
  updateInventoryToggle(true);
  inventoryLoad = (async () => {
    const pack = await worker.loadCity(manifest.data.pack);
    totalCount = pack.count;
    trails = pack.trails ?? [];
    fullInventoryLoaded = true;
  })();
  try { await inventoryLoad; } finally {
    inventoryLoad = null;
    shell.inventoryToggle.disabled = false;
    shell.inventoryToggle.removeAttribute('aria-busy');
    updateInventoryToggle();
  }
}

function updateInventoryToggle(loading = false) {
  const enabled = inventoryMode === 'all';
  shell.inventoryToggle.setAttribute('aria-checked', String(enabled));
  const statusEl = shell.inventoryToggle.querySelector('.inventory-toggle-status');
  if (!statusEl) return;
  if (loading) { statusEl.textContent = 'Loading complete inventory'; return; }
  const count = new Intl.NumberFormat('en-CA').format(totalCount);
  statusEl.textContent = enabled ? `${count} records shown` : `${count} highlights shown`;
}

function updateRouteCapsule() {
  if (!activeWalkPlan?.stops?.length) { shell.routeCapsuleGroup.hidden = true; return; }
  const n = activeWalkPlan.stops.length;
  shell.routeCapsuleGroup.hidden = false;
  shell.routeCapsule.hidden = false;
  shell.routeCapsule.textContent = `Walk · ${n} ${n === 1 ? 'stop' : 'stops'}`;
}

start().catch(error => {
  const main = document.createElement('main');
  main.className = 'fatal-error';
  const h1 = document.createElement('h1');
  h1.textContent = 'The tree map could not start';
  const p = document.createElement('p');
  p.textContent = navigator.onLine ? `Tree data or the map could not be loaded${error?.message ? `: ${error.message}` : ''}.` : 'You are offline. Connect once to save the tree map for offline use.';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Try again';
  btn.onclick = () => location.reload();
  main.append(h1, p, btn);
  document.body.replaceChildren(main);
  console.error(error);
});

if ('serviceWorker' in navigator) addEventListener('load', () => { void platform.swUpdates.register('/sw.js'); });
