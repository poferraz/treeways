import { svgIcon } from './icons.js';

const GUIDE_STEPS = [
  {
    icon: 'canopy',
    title: 'Explore the map',
    body: 'Filter 6,509 local tree highlights by mood or search by name offline. Toggle All public trees anytime to load all 185,307 city records.'
  },
  {
    icon: 'flip',
    title: 'Create or clear a walk',
    body: 'Pick a mood and tap 15 min walk or 30 min to generate a loop near the map centre (or tap Near me), or try 3 human-reviewed trails. Tap Clear walk or the × on the walk pill anytime to reset.'
  },
  {
    icon: 'blossom',
    title: 'Inspect any tree & move the panel',
    body: 'Tap any pin or walk stop for species cues and nearby clusters. Use the floating bottom button to expand, collapse, or switch to the full map.'
  }
];

/**
 * Renders the non-blocking onboarding guide explaining discovery, walks, and sheet controls.
 * Lazy-loaded to keep cold-start JS lean.
 *
 * @param {HTMLElement} root
 * @param {{ onDone?: () => void }} [options]
 */
export function renderOnboardingGuide(root, { onDone } = {}) {
  root.replaceChildren();
  root.scrollTop = 0;

  const eyebrow = document.createElement('p');
  eyebrow.className = 'section-label';
  eyebrow.textContent = 'Quick guide · Vancouver';

  const heading = document.createElement('h1');
  heading.textContent = 'How Treeways works';

  const intro = document.createElement('p');
  intro.className = 'muted-note';
  intro.textContent = 'An offline field guide and walk planner for Vancouver’s public trees — no sign-in, no tracking, zero API fees.';

  const list = document.createElement('ol');
  list.className = 'guide-steps';
  GUIDE_STEPS.forEach((step, index) => {
    const item = document.createElement('li');
    const num = document.createElement('span');
    num.className = 'step-num';
    num.textContent = String(index + 1);
    const icon = svgIcon(step.icon);
    const copy = document.createElement('span');
    copy.className = 'guide-step-copy';
    const title = document.createElement('strong');
    title.textContent = step.title;
    const body = document.createElement('span');
    body.textContent = step.body;
    copy.append(title, body);
    item.append(num, icon, copy);
    list.append(item);
  });

  const caution = document.createElement('div');
  caution.className = 'caution-band';
  caution.setAttribute('role', 'note');
  const cautionText = document.createElement('span');
  cautionText.textContent = 'Auto-suggested loops are not human reviewed. Always check live crossings and conditions, and look and learn without foraging from public trees.';
  caution.append(svgIcon('warning'), cautionText);

  const done = document.createElement('button');
  done.type = 'button';
  done.className = 'btn-primary guide-done-btn';
  done.textContent = 'Start exploring';
  if (onDone) done.addEventListener('click', onDone);

  root.append(eyebrow, heading, intro, list, caution, done);
}
