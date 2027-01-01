import { distanceMeters } from '../data/spatial-index.js';
import { classifyGiant } from './giant.js';
import { isFloweringFamily, isFruitFamily } from './tree-categories.js';
import { normalizeCultivar } from './tree.js';
import { formatStreetBlock } from './address.js';
import { GENUS_RECOGNITION_NOTES } from './genus-notes.js';

export { formatStreetBlock, GENUS_RECOGNITION_NOTES };

export const RECORD_ROLES = Object.freeze({
  reviewedTrail: 'Reviewed trail tree',
  giant: 'Measured giant',
  flowering: 'Flowering family',
  fruit: 'Fruit-tree family',
  maple: 'Maple canopy',
  publicTree: 'Public street tree'
});

export const STREET_TREE_CAUTION_COPY = 'Public street trees are exposed to urban road runoff and are not verified safe to eat or harvest.';

/**
 * Formats scientific binomial + optional cultivar, dropping `'NONE'` and cleaning hybrid `'X'`.
 * @param {Record<string, any>} tree
 */
export function formatScientificName(tree) {
  const genusRaw = String(tree?.genus ?? '').trim();
  const genus = genusRaw ? genusRaw.charAt(0).toUpperCase() + genusRaw.slice(1).toLowerCase() : '';
  const speciesRaw = String(tree?.species ?? '').trim().replace(/\s+/g, ' ');
  let species = speciesRaw.toLowerCase();
  if (species.endsWith(' x')) {
    species = `× ${species.slice(0, -2).trim()}`;
  } else if (species.startsWith('x ')) {
    species = `× ${species.slice(2).trim()}`;
  }
  const cultivar = normalizeCultivar(tree?.cultivar);
  const cultivarLabel = cultivar
    ? `'${cultivar.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, sep, char) => `${sep}${char.toUpperCase()}`)}'`
    : '';
  return [genus, species, cultivarLabel].filter(Boolean).join(' ');
}

/**
 * Replaces generic `'Municipal background tree'` eyebrows with an honest ecological/review role.
 * @param {Record<string, any>} tree
 * @param {string[]} [trailIds]
 */
export function classifyRecordRole(tree, trailIds = []) {
  const parts = [];
  if (classifyGiant(tree).isGiant) parts.push(RECORD_ROLES.giant);
  else if (isFloweringFamily(tree)) parts.push(RECORD_ROLES.flowering);
  else if (isFruitFamily(tree)) parts.push(RECORD_ROLES.fruit);
  else if (String(tree?.genus ?? '').toUpperCase() === 'ACER') parts.push(RECORD_ROLES.maple);
  else parts.push(RECORD_ROLES.publicTree);
  if (Array.isArray(trailIds) && trailIds.length > 0) parts.push(RECORD_ROLES.reviewedTrail);
  return parts.join(' · ');
}

/**
 * Translates municipal metric measurements into clear human-scale comparisons.
 * @param {Record<string, any>} tree
 */
export function formatHumanScaleSize(tree) {
  const heightM = Number(tree?.heightM);
  const diameterCm = Number(tree?.diameterCm);
  const hasHeight = Number.isFinite(heightM) && heightM > 0;
  const hasDbh = Number.isFinite(diameterCm) && diameterCm > 0;

  let heightLabel = 'Unknown';
  let heightComparison = null;
  if (hasHeight) {
    heightLabel = `${heightM.toFixed(1)} m`;
    const storeys = Math.max(1, Math.round(heightM / 3.3));
    heightComparison = `${storeys}-storey building`;
  }

  let dbhLabel = 'Unknown';
  let dbhComparison = null;
  if (hasDbh) {
    dbhLabel = `${Math.round(diameterCm)} cm DBH`;
    if (diameterCm >= 95) dbhComparison = 'two-person hug';
    else if (diameterCm >= 40) dbhComparison = 'arm-span hug';
    else if (diameterCm >= 20) dbhComparison = 'thick signpost';
    else dbhComparison = 'slender young trunk';
  }

  return {
    heightLabel,
    heightComparison,
    dbhLabel,
    dbhComparison,
    giant: classifyGiant(tree)
  };
}

/**
 * Formats plain-English compass bearing from origin to tree.
 * @param {{ latitude: number, longitude: number }} from
 * @param {{ latitude: number, longitude: number }} to
 */
export function formatCompassBearing(from, to) {
  if (!from || !to) return '';
  const dx = (Number(to.longitude) - Number(from.longitude)) * Math.cos(((Number(from.latitude) + Number(to.latitude)) / 2) * Math.PI / 180);
  const dy = Number(to.latitude) - Number(from.latitude);
  if (dx === 0 && dy === 0) return 'here';
  const deg = (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360;
  const dirs = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  return dirs[Math.round(deg / 45) % 8];
}

/**
 * P13 Empty-Registry Honesty: hide empty 12-month phenology bars when no verified bloom/harvest exists.
 * @param {Record<string, any>} tree
 */
export function shouldShowPhenologyTimeline(tree) {
  return Boolean(tree?.bloom || tree?.harvest || tree?.bloomMask || tree?.harvestMask);
}

/**
 * Always display the Look, Learn, Never Endorse notice on fruit/edible-associated genera.
 * @param {Record<string, any>} tree
 */
export function shouldShowStreetTreeCaution(tree) {
  return isFruitFamily(tree) || tree?.edibility?.status === 'reported-edible';
}

/**
 * Builds the complete Record-vs-Reference storytelling profile for a tree inspector.
 * @param {Record<string, any>} tree
 * @param {string[]} [trailIds]
 * @param {{ latitude: number, longitude: number } | null} [origin]
 */
export function buildFieldGuideProfile(tree, trailIds = [], origin = null) {
  const genusKey = String(tree?.genus ?? '').trim().toUpperCase();
  const genusCue = GENUS_RECOGNITION_NOTES[genusKey] ?? null;
  const targetPoint = /** @type {{ latitude: number, longitude: number }} */ (tree);
  const distanceM = origin ? Math.round(distanceMeters(origin, targetPoint)) : null;
  const bearing = origin ? formatCompassBearing(origin, targetPoint) : '';
  return {
    roleEyebrow: classifyRecordRole(tree, trailIds),
    scientificDisplay: formatScientificName(tree),
    streetBlock: formatStreetBlock(tree?.address),
    distanceM,
    bearing,
    size: formatHumanScaleSize(tree),
    recognition: genusCue,
    showPhenologyTimeline: shouldShowPhenologyTimeline(tree),
    showStreetTreeCaution: shouldShowStreetTreeCaution(tree),
    cautionCopy: STREET_TREE_CAUTION_COPY,
    trailIds: [...(trailIds ?? [])]
  };
}
