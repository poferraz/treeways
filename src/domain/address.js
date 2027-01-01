const STREET_ABBR = Object.freeze({
  AV: 'Ave',
  AVE: 'Ave',
  ST: 'St',
  RD: 'Rd',
  DR: 'Dr',
  BLVD: 'Blvd',
  CR: 'Cres',
  CRES: 'Cres',
  PL: 'Pl',
  LN: 'Ln',
  WY: 'Way',
  PKWY: 'Pkwy'
});

const CARDINALS = Object.freeze({ N: 'N', S: 'S', E: 'E', W: 'W', NE: 'NE', NW: 'NW', SE: 'SE', SW: 'SW' });

/**
 * Formats municipal uppercase addresses like `'1803 E 1ST AV'` to `'1803 E 1st Ave'`.
 * @param {string | null | undefined} address
 */
export function formatStreetBlock(address) {
  const raw = String(address ?? '').trim();
  if (!raw) return 'Vancouver public tree';
  return raw
    .split(/\s+/)
    .map(token => {
      const upper = token.toUpperCase();
      if (CARDINALS[upper]) return CARDINALS[upper];
      if (STREET_ABBR[upper]) return STREET_ABBR[upper];
      if (/^\d+(ST|ND|RD|TH)$/i.test(token)) return token.toLowerCase();
      if (/^\d+$/.test(token)) return token;
      return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
    })
    .join(' ');
}
