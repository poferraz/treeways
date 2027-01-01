import { maskHasMonth } from '../domain/phenology.js';
import { titleCase } from './format.js';
import { svgIcon } from './icons.js';

/**
 * Renders the Record-vs-Reference Field Guide inspector and "Where else can I go?" continuation.
 * Lazy-loaded to keep default startup bundle compact.
 *
 * @param {HTMLElement} root
 * @param {{
 *   tree: Record<string, any>,
 *   fieldGuide: Record<string, any>,
 *   nextDestinations?: Record<string, any> | null,
 *   distanceOrigin?: string,
 *   routeStopIndex?: number,
 *   hasUnreviewedWalk?: boolean
 * }} context
 * @param {{
 *   onStartLoopHere?: (tree: Record<string, any>) => void,
 *   onAddToWalk?: (tree: Record<string, any>) => void,
 *   onSelectTree?: (treeId: string) => void,
 *   onOpenTrail?: (trailId: string) => void,
 *   onBack?: () => void
 * }} [handlers]
 */
export function renderFieldGuidePanel(root, context, handlers = {}) {
  root.replaceChildren();
  const { tree, fieldGuide, nextDestinations = null, distanceOrigin = 'map centre', routeStopIndex = 0, hasUnreviewedWalk = false } = context ?? {};
  if (!tree || !fieldGuide) return;

  const header = document.createElement('header');
  const eyebrow = document.createElement('p');
  eyebrow.className = 'section-label';
  eyebrow.textContent = fieldGuide.roleEyebrow || 'Public street tree';

  const title = document.createElement('h1');
  title.textContent = titleCase(tree.commonName);

  const scientific = document.createElement('p');
  scientific.className = 'scientific-name';
  scientific.textContent = fieldGuide.scientificDisplay || '';

  const addressLine = document.createElement('p');
  addressLine.className = 'meta-line';
  const distText = fieldGuide.distanceM != null
    ? `${formatDistance(fieldGuide.distanceM)}${fieldGuide.bearing ? ` ${fieldGuide.bearing}` : ''} from ${distanceOrigin}`
    : `Vancouver · distance from ${distanceOrigin}`;
  addressLine.textContent = fieldGuide.streetBlock ? `${fieldGuide.streetBlock} · ${distText}` : distText;
  header.append(eyebrow, title, scientific, addressLine);

  const actions = document.createElement('div');
  actions.className = 'btn-row-3';
  const loopBtn = document.createElement('button');
  loopBtn.type = 'button';
  loopBtn.className = 'btn-primary';
  loopBtn.textContent = '15-min loop here';
  loopBtn.addEventListener('click', () => handlers.onStartLoopHere?.(tree));

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'btn-secondary';
  addBtn.textContent = routeStopIndex ? `Stop ${routeStopIndex}` : '+ Walk';
  addBtn.setAttribute('aria-label', routeStopIndex ? `Added as stop ${routeStopIndex}` : `Add ${titleCase(tree.commonName)} to walk`);
  addBtn.disabled = Boolean(routeStopIndex);
  addBtn.addEventListener('click', () => handlers.onAddToWalk?.(tree));

  const dirLink = document.createElement('a');
  dirLink.className = 'btn-secondary';
  dirLink.textContent = 'Directions';
  dirLink.href = `https://www.google.com/maps/dir/?api=1&destination=${Number(tree.latitude)},${Number(tree.longitude)}&travelmode=walking`;
  dirLink.target = '_blank';
  dirLink.rel = 'noopener noreferrer';
  dirLink.setAttribute('aria-label', `Walking directions to ${titleCase(tree.commonName)}`);
  actions.append(loopBtn, addBtn, dirLink);
  root.append(header, actions);

  if (fieldGuide.recognition) {
    const rec = document.createElement('section');
    rec.className = 'soft-plane';
    const recLabel = document.createElement('p');
    recLabel.className = 'section-label';
    recLabel.textContent = 'Quick recognition (genus guide)';
    const dl = document.createElement('dl');
    dl.className = 'facts-dl';
    for (const [term, value] of [
      ['Habit', fieldGuide.recognition.habit],
      ['Bark', fieldGuide.recognition.bark],
      ['Leaf', fieldGuide.recognition.leaf]
    ]) {
      if (!value) continue;
      const dt = document.createElement('dt');
      dt.textContent = term;
      const dd = document.createElement('dd');
      dd.textContent = value;
      dl.append(dt, dd);
    }
    rec.append(recLabel, dl);
    root.append(rec);
  }

  const record = document.createElement('section');
  const recHead = document.createElement('p');
  recHead.className = 'section-label';
  recHead.textContent = 'City field record';
  const dl = document.createElement('dl');
  dl.className = 'facts-dl';
  const heightValue = fieldGuide.size?.heightComparison
    ? `${fieldGuide.size.heightLabel} (${fieldGuide.size.heightComparison})`
    : (fieldGuide.size?.heightLabel ?? 'Unknown');
  const trunkValue = fieldGuide.size?.dbhComparison
    ? `${fieldGuide.size.dbhLabel} (${fieldGuide.size.dbhComparison})`
    : (fieldGuide.size?.dbhLabel ?? 'Unknown');
  for (const [term, value] of [
    ['Height', heightValue],
    ['Trunk', trunkValue],
    ['Source', `City of Vancouver Open Data · ID #${tree.id}`]
  ]) {
    const dt = document.createElement('dt');
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.textContent = value;
    dl.append(dt, dd);
  }
  record.append(recHead, dl);

  if (fieldGuide.showPhenologyTimeline) {
    record.append(buildPhenologyBar(tree));
  } else {
    const note = document.createElement('p');
    note.className = 'muted-note';
    note.textContent = 'Seasonal bloom dates not yet recorded in dataset.';
    record.append(note);
  }
  root.append(record);

  const continuation = renderContinuation(nextDestinations, tree, handlers);
  if (continuation) root.append(continuation);

  if (hasUnreviewedWalk) {
    root.append(noticeBand('Generated loops and custom routes are not human reviewed.'));
  }

  if (fieldGuide.showStreetTreeCaution) {
    root.append(noticeBand(fieldGuide.cautionCopy, 'caution-band'));
  }
}

function renderContinuation(nextDestinations, tree, handlers) {
  if (!nextDestinations) return null;
  const rows = [];

  const sisters = nextDestinations.sisterSpecimens ?? [];
  if (sisters.length > 0) {
    const closest = sisters[0];
    rows.push({
      title: `${sisters.length} more ${titleCase(tree.commonName)} nearby`,
      meta: `Closest ${formatDistance(closest.distanceM)} ${closest.bearingText ? closest.bearingText : ''} · Same species`,
      badge: null,
      onClick: () => handlers.onSelectTree?.(closest.id)
    });
  }

  for (const trail of nextDestinations.matchingTrails ?? []) {
    rows.push({
      title: `Part of ${trail.name}`,
      meta: trail.distanceToTrailheadM != null
        ? `Human-reviewed trail · ${formatDistance(trail.distanceToTrailheadM)}`
        : 'Human-reviewed trail',
      badge: 'HUMAN-REVIEWED',
      onClick: () => handlers.onOpenTrail?.(trail.id)
    });
  }

  if (nextDestinations.nearbyBlockCluster) {
    const { count } = nextDestinations.nearbyBlockCluster;
    rows.push({
      title: `${count} notable trees on this block`,
      meta: 'Start 15-min loop from here',
      badge: null,
      onClick: () => handlers.onStartLoopHere?.(tree)
    });
  }

  if (!rows.length) return null;

  const section = document.createElement('section');
  section.style.marginTop = '18px';
  const heading = document.createElement('h2');
  heading.textContent = 'Where else can I go?';
  const list = document.createElement('ul');
  list.className = 'continuation-list';
  for (const row of rows) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'continuation-row';
    const copy = document.createElement('span');
    const strong = document.createElement('strong');
    strong.textContent = row.title;
    const small = document.createElement('small');
    small.textContent = row.meta;
    if (row.badge) {
      const pill = document.createElement('span');
      pill.className = 'badge-pill';
      pill.textContent = row.badge;
      small.append(pill);
    }
    copy.append(strong, small);
    btn.append(copy, svgIcon('chevron'));
    btn.addEventListener('click', row.onClick);
    li.append(btn);
    list.append(li);
  }
  section.append(heading, list);
  return section;
}

function buildPhenologyBar(tree) {
  const wrap = document.createElement('div');
  const band = document.createElement('div');
  band.className = 'phenology-band';
  band.setAttribute('role', 'img');
  band.setAttribute('aria-label', 'Annual seasonal timing');
  for (let month = 1; month <= 12; month += 1) {
    const seg = document.createElement('span');
    const b = maskHasMonth(tree.bloomMask, month);
    const h = maskHasMonth(tree.harvestMask, month);
    seg.className = b && h ? 'both' : b ? 'bloom' : h ? 'harvest' : 'inactive';
    band.append(seg);
  }
  const months = document.createElement('div');
  months.className = 'phenology-months';
  months.innerHTML = '<span>Jan</span><span>Apr</span><span>Jul</span><span>Oct</span><span>Dec</span>';
  wrap.append(band, months);
  return wrap;
}

function noticeBand(text, className = 'provenance-band is-unreviewed') {
  const band = document.createElement('div');
  band.className = className;
  band.setAttribute('role', 'note');
  const msg = document.createElement('span');
  msg.textContent = text;
  band.append(svgIcon('warning'), msg);
  return band;
}

function formatDistance(distance) {
  const value = Number(distance);
  if (!Number.isFinite(value)) return 'Distance unavailable';
  return value < 1000 ? `${Math.max(10, Math.round(value / 10) * 10)} m` : `${(value / 1000).toFixed(1)} km`;
}

/**
 * Renders municipal data provenance and attribution info.
 * @param {HTMLElement} root
 * @param {Record<string, any>} manifest
 * @param {() => void} onBack
 */
export function renderSourceInfo(root, manifest, onBack) {
  root.replaceChildren();
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'text-button back-button';
  back.textContent = 'Back to nearby trees';
  back.addEventListener('click', onBack);
  const title = document.createElement('h1');
  title.textContent = 'Where the tree data comes from';
  const copy = document.createElement('p');
  copy.textContent = 'Treeways separates City of Vancouver public street-tree records from static genus recognition cues. Empty seasonal sources stay hidden, and street trees are never endorsed as safe to eat or harvest.';
  const dl = document.createElement('dl');
  dl.className = 'facts-dl';
  const dt = document.createElement('dt');
  dt.textContent = 'Source';
  const dd = document.createElement('dd');
  if (manifest?.attribution?.url) {
    const link = document.createElement('a');
    link.href = manifest.attribution.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = manifest.attribution.name;
    dd.append(link, document.createTextNode(` (${manifest.attribution.license})`));
  } else {
    dd.textContent = 'City of Vancouver Open Data';
  }
  dl.append(dt, dd);
  root.append(back, title, copy, dl);
}
