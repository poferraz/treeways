import { buildMapHandoffLinks } from '../services/platform.js';
import { svgIcon } from './icons.js';

/**
 * Renders the unified WalkPlan panel (reviewed trails, generated loops, and custom routes).
 * Lazy-loaded to keep the cold-start bundle lean.
 *
 * @param {HTMLElement} root
 * @param {Record<string, any>} walkPlan
 * @param {{
 *   origin?: { latitude: number, longitude: number } | null,
 *   isCustomizing?: boolean,
 *   onBack?: () => void,
 *   onFlip?: () => void,
 *   onCustomize?: () => void,
 *   onSelectStop?: (stop: Record<string, any>, index: number) => void,
 *   onMove?: (index: number, direction: number) => void,
 *   onRemove?: (index: number) => void,
 *   onClear?: () => void
 * }} [options]
 */
export function renderWalkPanel(root, walkPlan, options = {}) {
  root.replaceChildren();
  if (!walkPlan) return;
  const {
    origin = null,
    isCustomizing = false,
    onBack,
    onFlip,
    onCustomize,
    onSelectStop,
    onMove,
    onRemove,
    onClear
  } = options;

  const isReviewed = walkPlan.origin === 'reviewed';
  const band = document.createElement('div');
  band.className = `provenance-band ${isReviewed ? 'is-reviewed' : 'is-unreviewed'}`;
  band.setAttribute('role', 'note');
  if (!isReviewed) band.append(svgIcon('warning'));
  const badgeText = document.createElement('span');
  badgeText.textContent = walkPlan.provenanceBadge || (isReviewed ? 'Human-reviewed trail' : 'Custom route · Not human reviewed');
  band.append(badgeText);
  root.append(band);

  if (onBack || onClear) {
    const topBar = document.createElement('div');
    topBar.className = 'walk-top-bar';
    if (onBack) {
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'text-button back-button';
      back.textContent = 'Back to nearby trees';
      back.addEventListener('click', onBack);
      topBar.append(back);
    }
    if (onClear) {
      const clear = document.createElement('button');
      clear.type = 'button';
      clear.className = 'btn-clear-inline';
      clear.append(svgIcon('close'), document.createTextNode('Clear walk'));
      clear.addEventListener('click', onClear);
      topBar.append(clear);
    }
    root.append(topBar);
  }

  const title = document.createElement('h1');
  title.textContent = walkPlan.title || 'Your tree walk';

  const km = (Number(walkPlan.distanceM || 0) / 1000).toFixed(1);
  const distText = walkPlan.distanceKind === 'estimated-grid' ? `~${km} km est. (grid)` : `${km} km routed`;
  const stopCount = walkPlan.stops?.length ?? 0;
  const meta = document.createElement('p');
  meta.className = 'walk-meta';
  meta.setAttribute('role', 'status');
  meta.textContent = `${distText} · ${walkPlan.durationMinutesEst ?? 15} min · ${stopCount} ${stopCount === 1 ? 'stop' : 'stops'}`;
  root.append(title, meta);

  const actionRow = document.createElement('div');
  actionRow.className = 'btn-row';
  if (walkPlan.origin === 'generated' && walkPlan.shape === 'loop' && onFlip) {
    const flipBtn = document.createElement('button');
    flipBtn.type = 'button';
    flipBtn.className = 'btn-secondary';
    flipBtn.append(svgIcon('flip'), document.createTextNode('Flip loop'));
    flipBtn.addEventListener('click', onFlip);
    actionRow.append(flipBtn);
  }
  if (onCustomize && (!isCustomizing || walkPlan.origin !== 'custom')) {
    const customBtn = document.createElement('button');
    customBtn.type = 'button';
    customBtn.className = 'btn-secondary';
    customBtn.append(svgIcon('customize'), document.createTextNode('Customize'));
    customBtn.addEventListener('click', onCustomize);
    actionRow.append(customBtn);
  }
  if (actionRow.children.length > 0) root.append(actionRow);

  const list = document.createElement('ol');
  list.className = 'walk-stop-list';
  const showEditControls = isCustomizing || walkPlan.origin === 'custom';
  (walkPlan.stops ?? []).forEach((stop, index) => {
    const item = document.createElement('li');
    const num = document.createElement('span');
    num.className = 'stop-number';
    num.textContent = String(index + 1);

    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'stop-row-btn';
    const label = document.createElement('strong');
    label.textContent = stop.label || `Stop ${index + 1}`;
    stopBtn.append(label);
    const treeCount = stop.memberTreeIds?.length ?? 0;
    if (treeCount > 0) {
      const sub = document.createElement('small');
      sub.textContent = `${treeCount} ${treeCount === 1 ? 'recorded tree' : 'trees'}`;
      stopBtn.append(sub);
    }
    stopBtn.addEventListener('click', () => onSelectStop?.(stop, index));
    item.append(num, stopBtn);

    if (showEditControls) {
      const controls = document.createElement('div');
      controls.className = 'stop-controls';
      const earlier = controlButton('Earlier', `Move ${stop.label} earlier`, index === 0, () => onMove?.(index, -1));
      const later = controlButton('Later', `Move ${stop.label} later`, index === stopCount - 1, () => onMove?.(index, 1));
      const remove = controlButton('Remove', `Remove ${stop.label} from walk`, false, () => onRemove?.(index));
      controls.append(earlier, later, remove);
      item.append(controls);
    }
    list.append(item);
  });
  root.append(list);

  const handoff = buildMapHandoffLinks(walkPlan, origin);
  if (handoff.googleMapsUrl || handoff.appleMapsUrl) {
    const handoffRow = document.createElement('div');
    handoffRow.className = 'btn-row';
    if (handoff.appleMapsUrl) {
      const apple = document.createElement('a');
      apple.className = 'btn-secondary';
      apple.href = handoff.appleMapsUrl;
      apple.target = '_blank';
      apple.rel = 'noopener noreferrer';
      apple.textContent = 'Apple Maps';
      handoffRow.append(apple);
    }
    if (handoff.googleMapsUrl) {
      const google = document.createElement('a');
      google.className = 'btn-primary';
      google.href = handoff.googleMapsUrl;
      google.target = '_blank';
      google.rel = 'noopener noreferrer';
      google.textContent = handoff.truncatedStops > 0 ? 'Google Maps (3 corners)' : 'Google Maps';
      handoffRow.append(google);
    }
    root.append(handoffRow);

    if (handoff.truncatedStops > 0) {
      const caption = document.createElement('p');
      caption.className = 'walk-caption';
      caption.textContent = 'Full loop in Treeways · 3 key corners sent to Google Maps';
      root.append(caption);
    }
  }

  const caveat = document.createElement('p');
  caveat.className = 'data-caution';
  caveat.textContent = walkPlan.origin === 'reviewed'
    ? 'Accessibility, right of access, safety, and live conditions remain unknown. Check current conditions before setting out.'
    : 'Generated loops and custom routes are not human reviewed. Accessibility, safety, crossings, and access remain unknown.';
  root.append(caveat);
}

function controlButton(label, ariaLabel, disabled, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = label;
  btn.setAttribute('aria-label', ariaLabel);
  btn.disabled = disabled;
  btn.addEventListener('click', onClick);
  return btn;
}
