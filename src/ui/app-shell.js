import { createBottomSheet } from './bottom-sheet.js';
import { svgIcon } from './icons.js';

export function createAppShell() {
  const app = document.createElement('main');
  app.className = 'app-shell';

  const skipLink = document.createElement('a');
  skipLink.className = 'skip-link';
  skipLink.href = '#nearby-results';
  skipLink.textContent = 'Skip to nearby trees';

  const map = document.createElement('section');
  map.id = 'map';
  map.dataset.view = 'overview';
  map.setAttribute('role', 'region');
  map.setAttribute('aria-label', 'Interactive tree map of Vancouver');

  const toolbar = document.createElement('header');
  toolbar.className = 'toolbar';
  toolbar.setAttribute('aria-label', 'Map controls');

  const cityContext = document.createElement('div');
  cityContext.className = 'city-context';
  const brand = document.createElement('span');
  brand.className = 'wordmark';
  brand.textContent = 'Treeways';
  const place = document.createElement('span');
  place.className = 'city-place';
  place.textContent = `Vancouver · ${currentSeason()}`;
  cityContext.append(brand, place);

  const searchSlot = document.createElement('div');
  searchSlot.className = 'toolbar-search';
  const actionsSlot = document.createElement('div');
  actionsSlot.className = 'toolbar-actions';

  const overflowBtn = document.createElement('button');
  overflowBtn.type = 'button';
  overflowBtn.className = 'icon-button overflow-button';
  overflowBtn.setAttribute('aria-label', 'More options');
  overflowBtn.setAttribute('aria-expanded', 'false');
  overflowBtn.setAttribute('aria-controls', 'overflow-menu');
  overflowBtn.append(svgIcon('more'));

  const overflowMenu = document.createElement('div');
  overflowMenu.id = 'overflow-menu';
  overflowMenu.className = 'overflow-menu';
  overflowMenu.hidden = true;
  overflowMenu.setAttribute('role', 'menu');

  const themeMenuBtn = menuButton('Use dusk theme');
  const a2hsMenuBtn = menuButton('Add to Home Screen');
  const sourcesMenuBtn = menuButton('About the tree data');
  overflowMenu.append(themeMenuBtn, a2hsMenuBtn, sourcesMenuBtn);

  overflowBtn.addEventListener('click', () => {
    const next = !overflowMenu.hidden;
    overflowMenu.hidden = next;
    overflowBtn.setAttribute('aria-expanded', String(!next));
  });

  toolbar.append(cityContext, searchSlot, actionsSlot);

  const microGuide = document.createElement('div');
  microGuide.className = 'micro-guide';
  microGuide.hidden = true;
  const microText = document.createElement('p');
  microText.textContent = 'Pick a mood + 15 min for a walk, or tap any tree.';
  const microClose = document.createElement('button');
  microClose.type = 'button';
  microClose.setAttribute('aria-label', 'Dismiss quick guide');
  microClose.append(svgIcon('close'));
  microGuide.append(microText, microClose);

  const inspectorContent = document.createElement('div');
  inspectorContent.className = 'inspector-content';
  const sheet = createBottomSheet(inspectorContent);

  const routeCapsule = document.createElement('button');
  routeCapsule.type = 'button';
  routeCapsule.className = 'route-capsule';
  routeCapsule.hidden = true;

  const inventoryToggle = document.createElement('button');
  inventoryToggle.type = 'button';
  inventoryToggle.className = 'inventory-toggle';
  inventoryToggle.setAttribute('role', 'switch');
  inventoryToggle.setAttribute('aria-label', 'All public trees');
  inventoryToggle.setAttribute('aria-checked', 'false');
  const inventoryCopy = document.createElement('span');
  inventoryCopy.className = 'inventory-toggle-copy';
  const inventoryLabel = document.createElement('strong');
  inventoryLabel.textContent = 'All public trees';
  const inventoryStatus = document.createElement('small');
  inventoryStatus.className = 'inventory-toggle-status';
  inventoryStatus.textContent = 'Highlights load first';
  inventoryCopy.append(inventoryLabel, inventoryStatus);
  const inventoryTrack = document.createElement('span');
  inventoryTrack.className = 'inventory-toggle-track';
  inventoryTrack.setAttribute('aria-hidden', 'true');
  inventoryToggle.append(inventoryCopy, inventoryTrack);

  const mapActionsDock = document.createElement('div');
  mapActionsDock.className = 'map-actions-dock';
  mapActionsDock.append(inventoryToggle, routeCapsule);

  const offlineNotice = document.createElement('p');
  offlineNotice.className = 'offline-notice';
  offlineNotice.hidden = true;
  offlineNotice.setAttribute('role', 'status');

  const swUpdatePill = document.createElement('div');
  swUpdatePill.className = 'sw-update-pill';
  swUpdatePill.hidden = true;
  swUpdatePill.setAttribute('role', 'status');
  const swText = document.createElement('span');
  swText.textContent = 'New app version ready';
  const swReloadBtn = document.createElement('button');
  swReloadBtn.type = 'button';
  swReloadBtn.textContent = 'Reload';
  swUpdatePill.append(swText, swReloadBtn);

  app.append(skipLink, map, toolbar, overflowMenu, microGuide, mapActionsDock, offlineNotice, swUpdatePill, sheet.element);
  return {
    app,
    map,
    toolbar,
    searchSlot,
    actionsSlot,
    overflowBtn,
    overflowMenu,
    themeMenuBtn,
    a2hsMenuBtn,
    sourcesMenuBtn,
    microGuide,
    microClose,
    inspector: inspectorContent,
    sheet,
    inventoryToggle,
    routeCapsule,
    offlineNotice,
    swUpdatePill,
    swReloadBtn
  };
}

function menuButton(text) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('role', 'menuitem');
  btn.textContent = text;
  return btn;
}

function currentSeason(date = new Date()) {
  const month = date.getMonth() + 1;
  if (month >= 3 && month <= 5) return 'Spring';
  if (month >= 6 && month <= 8) return 'Summer';
  if (month >= 9 && month <= 11) return 'Autumn';
  return 'Winter';
}
