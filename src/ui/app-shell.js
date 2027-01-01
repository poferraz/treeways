import { createBottomSheet } from './bottom-sheet.js';
import { svgIcon } from './icons.js';

export function createAppShell() {
  const app = el('main', 'app-shell');

  const skipLink = /** @type {HTMLAnchorElement} */ (el('a', 'skip-link', 'Skip to nearby trees'));
  skipLink.href = '#nearby-results';

  const map = el('section');
  map.id = 'map';
  map.dataset.view = 'overview';
  map.setAttribute('role', 'region');
  map.setAttribute('aria-label', 'Interactive tree map of Vancouver');

  const toolbar = el('header', 'toolbar');
  toolbar.setAttribute('aria-label', 'Map controls');

  const cityContext = el('div', 'city-context');
  cityContext.append(el('span', 'wordmark', 'Treeways'), el('span', 'city-place', `Vancouver · ${currentSeason()}`));

  const searchSlot = el('div', 'toolbar-search');
  const actionsSlot = el('div', 'toolbar-actions');

  const overflowBtn = btn('icon-button overflow-button', '', 'More options');
  overflowBtn.setAttribute('aria-expanded', 'false');
  overflowBtn.setAttribute('aria-controls', 'overflow-menu');
  overflowBtn.append(svgIcon('more'));

  const overflowMenu = el('div', 'overflow-menu');
  overflowMenu.id = 'overflow-menu';
  overflowMenu.hidden = true;
  overflowMenu.setAttribute('role', 'menu');

  const guideMenuBtn = menuButton('How Treeways works');
  const themeMenuBtn = menuButton('Use dusk theme');
  const a2hsMenuBtn = menuButton('Add to Home Screen');
  const sourcesMenuBtn = menuButton('About the tree data');
  overflowMenu.append(guideMenuBtn, themeMenuBtn, a2hsMenuBtn, sourcesMenuBtn);

  overflowBtn.addEventListener('click', () => {
    const next = !overflowMenu.hidden;
    overflowMenu.hidden = next;
    overflowBtn.setAttribute('aria-expanded', String(!next));
  });

  toolbar.append(cityContext, searchSlot, actionsSlot);

  const microGuide = el('div', 'micro-guide');
  microGuide.hidden = true;
  const microActions = el('div', 'micro-guide-actions');
  const microGuideOpen = btn('micro-guide-action', 'Guide', 'How Treeways works');
  const microClose = btn('micro-guide-close', '', 'Dismiss quick guide');
  microClose.append(svgIcon('close'));
  microActions.append(microGuideOpen, microClose);
  microGuide.append(el('p', '', 'New here? Filter trees, build a walk, or tap any pin.'), microActions);

  const inspectorContent = el('div', 'inspector-content');
  const sheet = createBottomSheet(inspectorContent);

  const routeCapsuleGroup = el('div', 'route-capsule-group');
  routeCapsuleGroup.hidden = true;
  const routeCapsule = btn('route-capsule');
  const routeCapsuleClear = btn('route-capsule-clear', '', 'Cancel active walk');
  routeCapsuleClear.append(svgIcon('close'));
  routeCapsuleGroup.append(routeCapsule, routeCapsuleClear);

  const inventoryToggle = btn('inventory-toggle', '', 'All public trees');
  inventoryToggle.setAttribute('role', 'switch');
  inventoryToggle.setAttribute('aria-checked', 'false');
  const inventoryCopy = el('span', 'inventory-toggle-copy');
  inventoryCopy.append(el('strong', '', 'All public trees'), el('small', 'inventory-toggle-status', 'Highlights load first'));
  const inventoryTrack = el('span', 'inventory-toggle-track');
  inventoryTrack.setAttribute('aria-hidden', 'true');
  inventoryToggle.append(inventoryCopy, inventoryTrack);

  const mapActionsDock = el('div', 'map-actions-dock');
  mapActionsDock.append(inventoryToggle, routeCapsuleGroup);

  const offlineNotice = el('p', 'offline-notice');
  offlineNotice.hidden = true;
  offlineNotice.setAttribute('role', 'status');

  const swUpdatePill = el('div', 'sw-update-pill');
  swUpdatePill.hidden = true;
  swUpdatePill.setAttribute('role', 'status');
  const swReloadBtn = btn('', 'Reload');
  swUpdatePill.append(el('span', '', 'New app version ready'), swReloadBtn);

  app.append(skipLink, map, toolbar, overflowMenu, microGuide, mapActionsDock, offlineNotice, swUpdatePill, sheet.element);
  return {
    app,
    map,
    toolbar,
    searchSlot,
    actionsSlot,
    overflowBtn,
    overflowMenu,
    guideMenuBtn,
    themeMenuBtn,
    a2hsMenuBtn,
    sourcesMenuBtn,
    microGuide,
    microGuideOpen,
    microClose,
    inspector: inspectorContent,
    sheet,
    inventoryToggle,
    routeCapsuleGroup,
    routeCapsule,
    routeCapsuleClear,
    offlineNotice,
    swUpdatePill,
    swReloadBtn
  };
}

function el(tag, cls = '', text = '') {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}

function btn(cls = '', text = '', label = '') {
  const node = /** @type {HTMLButtonElement} */ (el('button', cls, text));
  node.type = 'button';
  if (label) node.setAttribute('aria-label', label);
  return node;
}

function menuButton(text) {
  const node = btn('', text);
  node.setAttribute('role', 'menuitem');
  return node;
}

function currentSeason(date = new Date()) {
  const month = date.getMonth() + 1;
  if (month >= 3 && month <= 5) return 'Spring';
  if (month >= 6 && month <= 8) return 'Summer';
  if (month >= 9 && month <= 11) return 'Autumn';
  return 'Winter';
}
