import { distanceMeters } from '../data/spatial-index.js';
import { classifyGiant } from './giant.js';
import { INTENT_FILTERS, matchesIntentFilter } from './tree-categories.js';
import { buildDensityClusters } from './trail-clusters.js';
import { formatStreetBlock } from './address.js';
import {
  PROVENANCE_BADGES,
  UNREVIEWED_DISCLAIMER,
  UNKNOWN_SAFETY_FIELDS,
  buildWalkPolyline,
  estimateGridWalkDistanceM,
  estimateWalkDurationMinutes
} from './walk-plan.js';

export const ARTERIAL_CORRIDORS = Object.freeze([
  'BROADWAY',
  'W 4TH AV',
  'E 4TH AV',
  'MAIN ST',
  'COMMERCIAL DR',
  'CAMBIE ST',
  'GRANVILLE ST',
  'BURRARD ST',
  'OAK ST',
  'KNIGHT ST',
  'KING EDWARD AV',
  'HASTINGS ST',
  'GEORGIA ST',
  'KINGSWAY',
  'FRASER ST',
  'VICTORIA DR',
  'NANAIMO ST',
  'MACDONALD ST',
  'ARBUTUS ST',
  'DUNBAR ST',
  '41ST AV',
  '49TH AV',
  '12TH AV',
  'POWELL ST',
  'CORDOVA ST'
]);

const ARTERIAL_PATTERNS = ARTERIAL_CORRIDORS.map(name => ({
  name,
  regex: new RegExp(`\\b${name.replace(/\s+/g, '\\s+')}\\b`, 'i')
}));

const DURATION_CONFIG = Object.freeze({
  15: { radiusM: 380, maxStops: 4, minStops: 3 },
  30: { radiusM: 700, maxStops: 5, minStops: 4 }
});

/**
 * Extracts a normalized Vancouver arterial corridor token from a municipal street address, if present.
 * @param {string | null | undefined} address
 * @returns {string | null}
 */
export function extractArterialCorridor(address) {
  const value = String(address ?? '').trim().toUpperCase().replace(/\bAVE\b/g, 'AV');
  if (!value) return null;
  for (const entry of ARTERIAL_PATTERNS) {
    if (entry.regex.test(value)) return entry.name;
  }
  return null;
}

/**
 * Generates a cohesive 15- or 30-min walking loop around `origin` purely client-side ($0 API cost).
 * Never emits human-reviewed status; always carries the unreviewed provenance badge and disclaimer.
 *
 * @param {Array<Record<string, any>>} trees
 * @param {{ latitude: number, longitude: number }} origin
 * @param {{ durationMinutes?: 15 | 30, intentId?: string, direction?: 'cw' | 'ccw' }} [options]
 */
export function generateWalkAroundOrigin(trees, origin, options = {}) {
  if (!Array.isArray(trees) || !origin || !Number.isFinite(origin.latitude) || !Number.isFinite(origin.longitude)) {
    return null;
  }
  const durationMinutes = Number(options.durationMinutes) === 30 ? 30 : 15;
  const intentId = options.intentId ?? 'all';
  const direction = options.direction === 'ccw' ? 'ccw' : 'cw';
  const config = DURATION_CONFIG[durationMinutes];

  const intentFiltered = trees.filter(tree => matchesIntentFilter(tree, intentId));
  const pool = intentFiltered.length >= config.minStops ? intentFiltered : trees;
  const withinRadius = pool.filter(tree => distanceMeters(origin, tree) <= config.radiusM);

  let candidates = buildScoredClusterCandidates(withinRadius, intentId);
  if (candidates.length < config.minStops) {
    const expandedRadius = Math.min(1000, Math.round(config.radiusM * 1.3));
    const expanded = pool.filter(tree => distanceMeters(origin, tree) <= expandedRadius);
    candidates = buildScoredClusterCandidates(expanded, intentId);
    if (candidates.length < config.minStops) {
      candidates = buildSparseTreeCandidates(expanded, intentId, origin, config.maxStops * 3);
    }
  }

  if (candidates.length === 0) return null;

  const picked = selectLoopStops(candidates, origin, config.maxStops, durationMinutes);
  const ordered = orderMonotonically(picked, direction);
  const stops = ordered.map(candidate => ({
    id: String(candidate.id),
    label: candidate.label,
    anchor: candidate.anchor,
    memberTreeIds: [...candidate.memberTreeIds],
    themeTreeIds: [...candidate.themeTreeIds],
    radiusM: candidate.radiusM
  }));

  const shape = stops.length >= 2 ? 'loop' : 'point-to-point';
  const distanceM = estimateGridWalkDistanceM(stops, shape);
  const intentLabel = INTENT_FILTERS.find(item => item.id === intentId)?.label ?? 'Nearby canopy';
  const title = intentId === 'all' ? 'Nearby canopy loop' : `${intentLabel} nearby`;

  return {
    id: `generated-${intentId}-${durationMinutes}-${direction}`,
    origin: 'generated',
    title,
    themeId: intentId,
    shape,
    stops,
    geometry: buildWalkPolyline(stops, shape),
    distanceM,
    distanceKind: 'estimated-grid',
    durationMinutesEst: estimateWalkDurationMinutes(distanceM, stops.length),
    provenanceBadge: PROVENANCE_BADGES.generated,
    disclaimer: UNREVIEWED_DISCLAIMER,
    sourceTrailId: null,
    stopOrderVersion: 1,
    direction,
    accessibilityNotes: UNKNOWN_SAFETY_FIELDS.accessibilityNotes,
    pedestrianPlausibility: UNKNOWN_SAFETY_FIELDS.pedestrianPlausibility,
    safetyNotes: UNKNOWN_SAFETY_FIELDS.safetyNotes,
    rightOfAccess: UNKNOWN_SAFETY_FIELDS.rightOfAccess,
    liveConditions: UNKNOWN_SAFETY_FIELDS.liveConditions
  };
}

function buildScoredClusterCandidates(trees, intentId) {
  if (trees.length < 3) return [];
  const byId = new Map(trees.map(tree => [String(tree.id), tree]));
  const clusters = buildDensityClusters(trees, {
    radiusM: 65,
    minimumTrees: 3,
    minimumThemeTrees: 1,
    theme: {
      id: intentId,
      displayName: intentId,
      matches: tree => matchesIntentFilter(tree, intentId)
    }
  });
  return clusters.map(cluster => {
    const anchorTree = byId.get(String(cluster.anchor.treeId));
    const arterial = extractArterialCorridor(anchorTree?.address);
    const hasGiant = cluster.memberTreeIds.some(id => classifyGiant(byId.get(String(id))).isGiant);
    const themeBoost = cluster.themeTreeCount > 0 ? 1 + Math.min(0.6, cluster.themeTreeCount * 0.15) : 0.8;
    const score = themeBoost * (1 + 0.35 * Math.log(Math.max(1, cluster.totalTreeCount)))
      + (hasGiant ? 0.35 : 0)
      + Math.min(0.4, cluster.diversityCount * 0.05)
      - (arterial ? 0.25 : 0);
    return {
      id: cluster.id,
      label: `${cluster.locationLabel} (${cluster.totalTreeCount} trees)`,
      anchor: cluster.anchor,
      memberTreeIds: cluster.memberTreeIds,
      themeTreeIds: cluster.themeTreeIds,
      radiusM: cluster.radiusM,
      arterial,
      score
    };
  }).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}

function buildSparseTreeCandidates(trees, intentId, origin, limit) {
  return [...trees]
    .sort((a, b) => distanceMeters(origin, a) - distanceMeters(origin, b) || String(a.id).localeCompare(String(b.id)))
    .slice(0, limit)
    .map(tree => {
      const arterial = extractArterialCorridor(tree.address);
      const isTheme = matchesIntentFilter(tree, intentId);
      const giantBonus = classifyGiant(tree).isGiant ? 0.45 : 0;
      const distPenalty = distanceMeters(origin, tree) / 1000;
      return {
        id: `stop-tree-${tree.id}`,
        label: formatStreetBlock(tree.address) || tree.commonName,
        anchor: { treeId: String(tree.id), latitude: Number(tree.latitude), longitude: Number(tree.longitude) },
        memberTreeIds: [String(tree.id)],
        themeTreeIds: isTheme ? [String(tree.id)] : [],
        radiusM: 40,
        arterial,
        score: (isTheme ? 1.4 : 0.9) + giantBonus - distPenalty * 0.2 - (arterial ? 0.25 : 0)
      };
    })
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}

function selectLoopStops(candidates, origin, maxStops, durationMinutes) {
  const minSeparationM = durationMinutes === 30 ? 110 : 75;
  const selected = [candidates[0]];
  const startArterial = candidates[0].arterial;
  const maxArterialPenaltyVirtualSec = 60;

  while (selected.length < maxStops) {
    const remaining = candidates.filter(candidate =>
      !selected.includes(candidate) &&
      selected.every(existing => distanceMeters(existing.anchor, candidate.anchor) >= minSeparationM)
    );
    if (!remaining.length) break;

    const scored = remaining.map(candidate => {
      const last = selected[selected.length - 1];
      const crossesArterial = Boolean(
        (candidate.arterial && last.arterial && candidate.arterial !== last.arterial) ||
        (candidate.arterial && !startArterial)
      );
      const arterialPenalty = crossesArterial ? maxArterialPenaltyVirtualSec / 120 : 0;
      const legDistanceKm = distanceMeters(last.anchor, candidate.anchor) / 1000;
      const originPull = Math.abs(distanceMeters(origin, candidate.anchor) - durationMinutes * 16) / 1000;
      return {
        candidate,
        utility: candidate.score - arterialPenalty - legDistanceKm * 0.45 - originPull * 0.15
      };
    }).sort((a, b) => b.utility - a.utility || a.candidate.id.localeCompare(b.candidate.id));

    selected.push(scored[0].candidate);
  }
  return selected;
}

function orderMonotonically(stops, direction) {
  if (stops.length <= 2) return stops;
  const centroid = stops.reduce(
    (acc, stop) => ({
      latitude: acc.latitude + stop.anchor.latitude / stops.length,
      longitude: acc.longitude + stop.anchor.longitude / stops.length
    }),
    { latitude: 0, longitude: 0 }
  );
  const withAngles = stops.map(stop => ({
    stop,
    angle: Math.atan2(stop.anchor.latitude - centroid.latitude, stop.anchor.longitude - centroid.longitude)
  }));
  withAngles.sort((a, b) => direction === 'ccw' ? a.angle - b.angle : b.angle - a.angle);
  return withAngles.map(item => item.stop);
}
