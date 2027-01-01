import { distanceMeters } from '../data/spatial-index.js';
import { formatStreetBlock } from './address.js';
import { formatCompassBearing } from './field-guide.js';
import { orderedClusterStops } from './trails.js';

/**
 * Computes "Where else can I go?" suggestions purely from local worker data ($0 API cost).
 * @param {Record<string, any>} tree
 * @param {Array<Record<string, any>>} nearbyTrees
 * @param {Array<Record<string, any>>} [trails]
 * @param {string[]} [trailIds]
 * @param {{ latitude: number, longitude: number } | null} [origin]
 */
export function selectNextDestinations(tree, nearbyTrees = [], trails = [], trailIds = [], origin = null) {
  const activeOrigin = /** @type {{ latitude: number, longitude: number }} */ (origin ?? tree);
  const targetId = String(tree?.id ?? '');
  const targetKey = `${String(tree?.genus ?? '').toUpperCase()}:${String(tree?.species ?? '').toUpperCase()}:${String(tree?.cultivar ?? '').toUpperCase()}`;

  const sisterSpecimens = nearbyTrees
    .filter(candidate => String(candidate.id) !== targetId)
    .filter(candidate => {
      const key = `${String(candidate.genus ?? '').toUpperCase()}:${String(candidate.species ?? '').toUpperCase()}:${String(candidate.cultivar ?? '').toUpperCase()}`;
      return key === targetKey;
    })
    .map(candidate => {
      const point = /** @type {{ latitude: number, longitude: number }} */ (candidate);
      return {
        id: String(candidate.id),
        commonName: candidate.commonName,
        address: formatStreetBlock(candidate.address),
        distanceM: Math.round(distanceMeters(activeOrigin, point)),
        bearingText: formatCompassBearing(activeOrigin, point)
      };
    })
    .sort((a, b) => a.distanceM - b.distanceM || a.id.localeCompare(b.id))
    .slice(0, 5);

  const blockRadiusM = 120;
  const blockMembers = nearbyTrees.filter(
    candidate => String(candidate.id) !== targetId && distanceMeters(tree, candidate) <= blockRadiusM
  );
  const nearbyBlockCluster = blockMembers.length >= 2
    ? {
        count: blockMembers.length,
        treeIds: blockMembers.map(member => String(member.id)),
        radiusM: blockRadiusM
      }
    : null;

  const memberSet = new Set((trailIds ?? []).map(String));
  const trailDistances = (trails ?? []).map(trail => {
    const stops = orderedClusterStops(trail);
    const trailhead = stops[0]?.anchor;
    const distanceToTrailheadM = trailhead ? Math.round(distanceMeters(activeOrigin, trailhead)) : null;
    return {
      id: String(trail.id),
      name: trail.name,
      distanceToTrailheadM
    };
  });

  const matchingTrails = trailDistances
    .filter(trail => memberSet.has(trail.id))
    .sort((a, b) => (a.distanceToTrailheadM ?? Infinity) - (b.distanceToTrailheadM ?? Infinity));

  const nearestTrailhead = [...trailDistances]
    .filter(trail => trail.distanceToTrailheadM != null)
    .sort((a, b) => (a.distanceToTrailheadM ?? Infinity) - (b.distanceToTrailheadM ?? Infinity))[0] ?? null;

  return {
    sisterSpecimens,
    nearbyBlockCluster,
    matchingTrails,
    nearestTrailhead: nearestTrailhead
      ? { id: nearestTrailhead.id, name: nearestTrailhead.name, distanceM: nearestTrailhead.distanceToTrailheadM }
      : null
  };
}
