import { maskHasMonth } from '../domain/phenology.js';
import { INTENT_FILTERS, treeCategoryLabel, treeMarkerCategory } from '../domain/tree-categories.js';
import { scientificName, titleCase } from './format.js';
import { svgIcon } from './icons.js';

export function renderNearbyInspector(root, trees, options) {
  const {
    total,
    onSelect,
    onTrails,
    onIntentChange,
    onQuickWalk,
    activeIntent = 'all',
    highlightMode = false,
    distanceOrigin = 'map centre'
  } = options;

  root.replaceChildren();
  const eyebrow = document.createElement('p');
  eyebrow.className = 'section-label';
  eyebrow.textContent = highlightMode
    ? `Explore nearby · ${formatCount(total)} highlights · Offline ready`
    : `Explore nearby · ${formatCount(total)} public trees`;
  root.append(eyebrow);

  const chipRow = document.createElement('div');
  chipRow.className = 'chip-row';
  chipRow.setAttribute('role', 'group');
  chipRow.setAttribute('aria-label', 'Filter nearby trees by interest');
  for (const intent of INTENT_FILTERS) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip-intent';
    chip.dataset.intent = intent.id;
    chip.textContent = intent.id === 'all' ? 'All' : intent.label;
    chip.setAttribute('aria-pressed', String(intent.id === activeIntent));
    chip.addEventListener('click', () => onIntentChange?.(intent.id));
    chipRow.append(chip);
  }
  root.append(chipRow);

  const pills = document.createElement('div');
  pills.className = 'pill-actions';
  if (onQuickWalk) {
    const w15 = document.createElement('button');
    w15.type = 'button';
    w15.className = 'pill-action is-primary';
    w15.textContent = '15 min walk';
    w15.addEventListener('click', () => onQuickWalk(15));
    const w30 = document.createElement('button');
    w30.type = 'button';
    w30.className = 'pill-action';
    w30.textContent = '30 min';
    w30.addEventListener('click', () => onQuickWalk(30));
    pills.append(w15, w30);
  }
  if (onTrails) {
    const trailsBtn = document.createElement('button');
    trailsBtn.type = 'button';
    trailsBtn.className = 'pill-action';
    trailsBtn.textContent = '3 Trails';
    trailsBtn.setAttribute('aria-label', 'Explore 3 trails');
    trailsBtn.addEventListener('click', onTrails);
    pills.append(trailsBtn);
  }
  if (pills.children.length) root.append(pills);

  const nearby = document.createElement('section');
  nearby.id = 'nearby-results';
  nearby.className = 'nearby-results';
  nearby.tabIndex = -1;
  const headingRow = document.createElement('div');
  headingRow.className = 'section-heading-row';
  const heading = document.createElement('h2');
  heading.textContent = `${highlightMode ? 'Tree highlights' : 'Trees'} near ${distanceOrigin}`;
  const count = document.createElement('span');
  count.className = 'tabular';
  count.textContent = highlightMode ? `${formatCount(total)} highlights` : `${formatCount(total)} visible`;
  headingRow.append(heading, count);
  nearby.append(headingRow);

  if (!trees.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    const emptyTitle = document.createElement('strong');
    emptyTitle.textContent = highlightMode ? 'No tree highlights are visible in this area.' : 'No public trees match these filters in this area.';
    const emptyCopy = document.createElement('p');
    emptyCopy.textContent = 'Clear filters or move the map to search another area.';
    empty.append(emptyTitle, emptyCopy);
    nearby.append(empty);
  } else {
    const list = document.createElement('ol');
    list.className = 'tree-result-list';
    for (const tree of trees) list.append(createTreeResult(tree, onSelect));
    nearby.append(list);
  }
  root.append(nearby);
}

function createTreeResult(tree, onSelect) {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  const cat = treeMarkerCategory(tree);
  const badge = document.createElement('span');
  badge.className = `badge-circle ${cat}`;
  const iconName = cat === 'fruit' ? 'fruit' : cat === 'large' ? 'giant' : cat === 'other' ? 'canopy' : 'blossom';
  badge.append(svgIcon(iconName));

  const copy = document.createElement('span');
  copy.className = 'result-copy';
  const name = document.createElement('strong');
  name.textContent = titleCase(tree.commonName);
  const scientific = document.createElement('em');
  scientific.textContent = scientificName(tree);
  const meta = document.createElement('span');
  meta.className = 'result-meta';
  meta.textContent = `${formatDistance(tree.distance)} · ${treeCategoryLabel(tree)}`;
  copy.append(name, scientific, meta);

  button.append(badge, copy, svgIcon('chevron'));
  button.addEventListener('click', () => onSelect(tree));
  item.append(button);
  return item;
}

function formatCount(value) {
  return new Intl.NumberFormat('en-CA').format(value);
}

function formatDistance(distance) {
  if (!Number.isFinite(distance)) return 'Nearby';
  return distance < 1000 ? `${Math.max(10, Math.round(distance / 10) * 10)} m` : `${(distance / 1000).toFixed(1)} km`;
}

export function seasonalState(tree, date = new Date()) {
  const month = date.getMonth() + 1;
  if (maskHasMonth(tree?.bloomMask, month)) return { label: 'Blooming now', className: 'bloom' };
  if (maskHasMonth(tree?.harvestMask, month)) return { label: 'Reported harvest period', className: 'harvest' };
  if (tree?.bloomMask || tree?.harvestMask) return { label: 'Seasonal period expected later', className: 'dormant' };
  return { label: 'Seasonal timing not recorded', className: 'dormant' };
}
