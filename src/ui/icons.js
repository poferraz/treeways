const SVG_NS = 'http://www.w3.org/2000/svg';

const PATHS = {
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.3-4.3'],
  locate: ['M12 2v3', 'M12 19v3', 'M2 12h3', 'M19 12h3', 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'],
  more: ['M5 12h.01', 'M12 12h.01', 'M19 12h.01'],
  blossom: ['M12 7a2.5 2.5 0 1 0-4.3 1.7', 'M12 7a2.5 2.5 0 1 1 4.3 1.7', 'M16.3 8.7A2.5 2.5 0 1 1 15 13.5', 'M15 13.5a2.5 2.5 0 1 1-3 2.5', 'M12 16a2.5 2.5 0 1 1-3-2.5', 'M9 13.5a2.5 2.5 0 1 1-1.3-4.8', 'M12 12h.01'],
  fruit: ['M12 6c-2.5-1.5-6 0-6 4 0 4.5 3.2 8 6 8s6-3.5 6-8c0-4-3.5-5.5-6-4Z', 'M12 6V3', 'M12 4c1.5-1 3-.8 3.5.5'],
  canopy: ['M12 21v-7', 'M7 14h10a4 4 0 0 0-1-7.9A5 5 0 0 0 6.2 7 3.5 3.5 0 0 0 7 14Z'],
  giant: ['M12 21V9', 'm9 21 3-4 3 4', 'M12 3l6 8H6l6-8Z'],
  chevron: ['m9 18 6-6-6-6'],
  warning: ['M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z', 'M12 9v4', 'M12 17h.01'],
  flip: ['m17 2 4 4-4 4', 'M3 11V9a4 4 0 0 1 4-4h14', 'm7 22-4-4 4-4', 'M21 13v2a4 4 0 0 1-4 4H3'],
  customize: ['M4 6h16', 'M4 12h16', 'M4 18h16', 'M8 4v4', 'M16 10v4', 'M10 16v4'],
  share: ['M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7', 'm16 6-4-4-4 4', 'M12 2v13'],
  plusSquare: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z', 'M12 8v8', 'M8 12h8'],
  toggle: ['M7 7h10a5 5 0 0 1 0 10H7A5 5 0 0 1 7 7Z', 'M17 12h.01'],
  list: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01'],
  close: ['M18 6 6 18', 'm6 6 12 12'],
  reload: ['M21 12a9 9 0 1 1-3-6.7L21 8', 'M21 3v5h-5']
};

/**
 * Creates a crisp 1.75px monochrome inline SVG icon (zero emoji).
 * @param {keyof typeof PATHS} name
 * @param {string} [className]
 */
export function svgIcon(name, className = 'icon') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const d of PATHS[name] ?? PATHS.canopy) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
}
