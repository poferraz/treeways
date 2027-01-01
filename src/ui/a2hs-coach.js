import { svgIcon } from './icons.js';

/**
 * Renders the post-value, eviction-shield Add to Home Screen coach sheet.
 * @param {HTMLElement} root
 * @param {{
 *   isIosSafari?: boolean,
 *   canPromptInstall?: boolean,
 *   onInstall?: () => void,
 *   onDismiss?: () => void,
 *   onDone?: () => void
 * }} [options]
 */
export function renderA2hsCoach(root, options = {}) {
  root.replaceChildren();
  const { isIosSafari = false, canPromptInstall = false, onInstall, onDismiss, onDone } = options;

  const eyebrow = document.createElement('p');
  eyebrow.className = 'section-label';
  eyebrow.textContent = isIosSafari ? 'iOS Safari · Offline field guide' : 'Offline field guide';

  const title = document.createElement('h1');
  title.textContent = 'Keep Treeways on Home Screen';

  const subtitle = document.createElement('p');
  subtitle.className = 'meta-line';
  subtitle.textContent = 'Opens offline faster and helps keep saved Vancouver tree data ready.';
  root.append(eyebrow, title, subtitle);

  if (isIosSafari) {
    const steps = document.createElement('ol');
    steps.className = 'a2hs-steps';
    const items = [
      ['1', 'share', 'Tap Share'],
      ['2', 'plusSquare', 'Choose "Add to Home Screen"'],
      ['3', 'toggle', 'Keep "Open as Web App" ON']
    ];
    for (const [num, icon, text] of items) {
      const li = document.createElement('li');
      const badge = document.createElement('span');
      badge.className = 'step-num';
      badge.textContent = num;
      const copy = document.createElement('span');
      copy.textContent = text;
      li.append(badge, svgIcon(/** @type {any} */ (icon)), copy);
      steps.append(li);
    }
    root.append(steps);
  } else if (!canPromptInstall) {
    const fallback = document.createElement('p');
    fallback.className = 'muted-note';
    fallback.textContent = 'Open your browser menu and choose "Add to Home Screen" or "Install app".';
    root.append(fallback);
  }

  const row = document.createElement('div');
  row.className = 'btn-row';
  const notNow = document.createElement('button');
  notNow.type = 'button';
  notNow.className = 'btn-secondary';
  notNow.textContent = 'Not now';
  notNow.addEventListener('click', () => onDismiss?.());

  const primary = document.createElement('button');
  primary.type = 'button';
  primary.className = 'btn-primary';
  primary.textContent = canPromptInstall ? 'Install Treeways' : 'Got it';
  primary.addEventListener('click', () => {
    if (canPromptInstall) onInstall?.();
    else onDone?.();
  });

  row.append(notNow, primary);
  root.append(row);
}
