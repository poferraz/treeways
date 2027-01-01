import { distanceMeters } from '../data/spatial-index.js';
import { orderedClusterStops } from './trails.js';
import { normalizeStopAnchor } from './walk-anchor.js';

export { normalizeStopAnchor };

export const PROVENANCE_BADGES = Object.freeze({
  reviewed: 'Human-reviewed trail',
  generated: 'Auto-suggested loop · Not human reviewed',
  custom: 'Custom route · Not human reviewed'
});

export const UNREVIEWED_DISCLAIMER = 'Generated loops and custom routes are not human reviewed. Accessibility, safety, crossings, and access remain unknown.';

export const UNKNOWN_SAFETY_FIELDS = Object.freeze({
  accessibilityNotes: 'unknown',
  pedestrianPlausibility: 'unknown',
  safetyNotes: 'unknown',
  rightOfAccess: 'unknown',
  liveConditions: 'unknown'
});

export const WALK_GRID_FACTOR = 1.32;
export const WALK_PACE_M_PER_MIN = 83.3;
export const STOP_PAUSE_MIN = 0.75;

/**
 * Builds a straight-line GeoJSON LineString connecting ordered stops.
 * @param {Array<Record<string, any>>} stops
 * @param {'loop' | 'point-to-point'} [shape]
 */
export function buildWalkPolyline(stops = [], shape = 'loop') {
  const coords = stops.map(stop => {
    const anchor = normalizeStopAnchor(stop);
    return [anchor.longitude, anchor.latitude];
  });
  if (shape === 'loop' && coords.length >= 2) {
    const first = coords[0];
    const last = coords[coords.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      coords.push([first[0], first[1]]);
    }
  }
  return { type: 'LineString', coordinates: coords };
}

/**
 * Estimates street-grid walking distance in metres from straight-line legs using a city grid factor.
 * @param {Array<Record<string, any>>} stops
 * @param {'loop' | 'point-to-point'} [shape]
 * @param {number} [gridFactor]
 */
export function estimateGridWalkDistanceM(stops = [], shape = 'loop', gridFactor = WALK_GRID_FACTOR) {
  if (!Array.isArray(stops) || stops.length < 2) return 0;
  let straightM = 0;
  for (let i = 0; i < stops.length - 1; i += 1) {
    straightM += distanceMeters(normalizeStopAnchor(stops[i]), normalizeStopAnchor(stops[i + 1]));
  }
  if (shape === 'loop') {
    straightM += distanceMeters(normalizeStopAnchor(stops[stops.length - 1]), normalizeStopAnchor(stops[0]));
  }
  return Math.round(straightM * gridFactor);
}

/**
 * Estimates walk duration in whole minutes including brief pauses at each stop.
 * @param {number} distanceM
 * @param {number} stopCount
 */
export function estimateWalkDurationMinutes(distanceM, stopCount = 0) {
  const walkingMin = Math.max(0, Number(distanceM) || 0) / WALK_PACE_M_PER_MIN;
  const pauseMin = Math.max(0, Number(stopCount) || 0) * STOP_PAUSE_MIN;
  return Math.max(1, Math.round(walkingMin + pauseMin));
}

/**
 * Converts a compiled human-reviewed trail into the canonical WalkPlan contract.
 * @param {Record<string, any>} trail
 */
export function fromReviewedTrail(trail) {
  const rawStops = orderedClusterStops(trail);
  const uniqueStops = rawStops.filter((stop, index, list) => index === 0 || stop.id !== list[0].id);
  const stops = uniqueStops.map(stop => ({
    id: String(stop.id),
    label: stop.locationLabel,
    anchor: normalizeStopAnchor(stop),
    memberTreeIds: [...(stop.memberTreeIds ?? [])].map(String),
    themeTreeIds: [...(stop.themeTreeIds ?? [])].map(String),
    radiusM: Number(stop.radiusM) || 70
  }));
  const distanceM = Number(trail?.route?.distanceM) || estimateGridWalkDistanceM(stops, trail.shape);
  const durationMinutesEst = trail?.route?.durationS
    ? Math.max(1, Math.round(Number(trail.route.durationS) / 60))
    : estimateWalkDurationMinutes(distanceM, stops.length);
  return {
    id: `trail:${trail.id}`,
    origin: 'reviewed',
    title: trail.name,
    themeId: trail.theme?.id ?? 'reviewed',
    shape: trail.shape,
    stops,
    geometry: structuredClone(trail.route.geometry),
    distanceM,
    distanceKind: 'routed-ors',
    durationMinutesEst,
    provenanceBadge: PROVENANCE_BADGES.reviewed,
    disclaimer: trail.narrative ?? '',
    sourceTrailId: String(trail.id),
    stopOrderVersion: 1,
    ...UNKNOWN_SAFETY_FIELDS
  };
}

/**
 * Normalizes custom tree stops or stop objects into a canonical WalkPlan.
 * @param {Array<Record<string, any>>} stops
 * @param {Record<string, any>} [options]
 */
export function fromCustomStops(stops = [], options = {}) {
  const normalizedStops = stops.map((stop, index) => {
    const anchor = normalizeStopAnchor(stop);
    const id = String(stop.id ?? anchor.treeId ?? `stop-${index + 1}`);
    const label = stop.label ?? stop.locationLabel ?? stop.commonName ?? stop.address ?? `Stop ${index + 1}`;
    const members = Array.isArray(stop.memberTreeIds)
      ? stop.memberTreeIds.map(String)
      : anchor.treeId ? [anchor.treeId] : [];
    const themes = Array.isArray(stop.themeTreeIds) ? stop.themeTreeIds.map(String) : [...members];
    return {
      id,
      label: String(label),
      anchor,
      memberTreeIds: members,
      themeTreeIds: themes,
      radiusM: stop.radiusM != null ? Number(stop.radiusM) : undefined
    };
  });
  const shape = options.shape === 'loop' ? 'loop' : 'point-to-point';
  const distanceM = estimateGridWalkDistanceM(normalizedStops, shape);
  return {
    id: options.id ?? 'custom-walk',
    origin: 'custom',
    title: options.title ?? 'Your custom tree walk',
    themeId: options.themeId ?? 'custom',
    shape,
    stops: normalizedStops,
    geometry: buildWalkPolyline(normalizedStops, shape),
    distanceM,
    distanceKind: 'estimated-grid',
    durationMinutesEst: estimateWalkDurationMinutes(distanceM, normalizedStops.length),
    provenanceBadge: PROVENANCE_BADGES.custom,
    disclaimer: UNREVIEWED_DISCLAIMER,
    sourceTrailId: options.sourceTrailId ?? null,
    stopOrderVersion: Number(options.stopOrderVersion) || 1,
    ...UNKNOWN_SAFETY_FIELDS
  };
}

/**
 * Forks any reviewed or generated WalkPlan into an editable custom route,
 * immediately stripping any human-reviewed badge.
 * @param {Record<string, any>} walkPlan
 * @param {number} [stopOrderVersion]
 */
export function forkAsCustomPlan(walkPlan, stopOrderVersion) {
  const nextVersion = stopOrderVersion ?? (Number(walkPlan?.stopOrderVersion) || 0) + 1;
  return fromCustomStops(walkPlan?.stops ?? [], {
    id: `custom-from-${walkPlan?.sourceTrailId ?? walkPlan?.id ?? 'walk'}`,
    title: walkPlan?.origin === 'reviewed' ? `${walkPlan.title} (custom copy)` : walkPlan?.title ?? 'Your custom tree walk',
    themeId: walkPlan?.themeId ?? 'custom',
    shape: walkPlan?.shape ?? 'point-to-point',
    sourceTrailId: walkPlan?.sourceTrailId ?? null,
    stopOrderVersion: nextVersion
  });
}

/**
 * Reverses traversal order of stops for a loop (CW <-> CCW).
 * Calling on a reviewed trail forks it into a custom route so reviewed provenance is never misrepresented.
 * @param {Record<string, any>} walkPlan
 */
export function flipGeneratedLoopDirection(walkPlan) {
  if (!walkPlan || !Array.isArray(walkPlan.stops) || walkPlan.stops.length < 3) return walkPlan;
  const [start, ...rest] = walkPlan.stops;
  const stops = [start, ...rest.reverse()];
  const distanceM = estimateGridWalkDistanceM(stops, 'loop');
  const forkedFromReviewed = walkPlan.origin === 'reviewed';
  return {
    ...walkPlan,
    origin: forkedFromReviewed ? 'custom' : walkPlan.origin,
    provenanceBadge: forkedFromReviewed ? PROVENANCE_BADGES.custom : walkPlan.provenanceBadge,
    disclaimer: forkedFromReviewed ? UNREVIEWED_DISCLAIMER : walkPlan.disclaimer,
    direction: walkPlan.direction === 'ccw' ? 'cw' : 'ccw',
    stops,
    geometry: buildWalkPolyline(stops, 'loop'),
    distanceM,
    distanceKind: forkedFromReviewed ? 'estimated-grid' : walkPlan.distanceKind,
    durationMinutesEst: estimateWalkDurationMinutes(distanceM, stops.length),
    stopOrderVersion: (Number(walkPlan.stopOrderVersion) || 0) + 1
  };
}

/**
 * Moves a stop and converts the plan to custom provenance immediately.
 * @param {Record<string, any>} walkPlan
 * @param {number} fromIndex
 * @param {number} toIndex
 */
export function reorderPlanStop(walkPlan, fromIndex, toIndex) {
  const stops = [...(walkPlan?.stops ?? [])];
  if (fromIndex < 0 || fromIndex >= stops.length || toIndex < 0 || toIndex >= stops.length || fromIndex === toIndex) {
    return walkPlan;
  }
  const [moved] = stops.splice(fromIndex, 1);
  stops.splice(toIndex, 0, moved);
  return fromCustomStops(stops, {
    id: `custom-${walkPlan?.sourceTrailId ?? walkPlan?.id ?? 'walk'}`,
    title: walkPlan?.origin === 'reviewed' ? `${walkPlan.title} (custom copy)` : walkPlan?.title,
    themeId: walkPlan?.themeId,
    shape: walkPlan?.shape,
    sourceTrailId: walkPlan?.sourceTrailId ?? null,
    stopOrderVersion: (Number(walkPlan?.stopOrderVersion) || 0) + 1
  });
}

/**
 * Removes a stop and converts the plan to custom provenance immediately.
 * @param {Record<string, any>} walkPlan
 * @param {number} index
 */
export function removePlanStop(walkPlan, index) {
  const stops = (walkPlan?.stops ?? []).filter((_, itemIndex) => itemIndex !== index);
  return fromCustomStops(stops, {
    id: `custom-${walkPlan?.sourceTrailId ?? walkPlan?.id ?? 'walk'}`,
    title: walkPlan?.origin === 'reviewed' ? `${walkPlan.title} (custom copy)` : walkPlan?.title,
    themeId: walkPlan?.themeId,
    shape: walkPlan?.shape,
    sourceTrailId: walkPlan?.sourceTrailId ?? null,
    stopOrderVersion: (Number(walkPlan?.stopOrderVersion) || 0) + 1
  });
}

/**
 * Appends a tree or stop (deduplicated by id) and converts the plan to custom provenance.
 * @param {Record<string, any>} walkPlan
 * @param {Record<string, any>} stopOrTree
 */
export function appendPlanStop(walkPlan, stopOrTree) {
  const existing = [...(walkPlan?.stops ?? [])];
  const candidateId = String(stopOrTree?.id ?? stopOrTree?.anchor?.treeId ?? '');
  if (candidateId && existing.some(stop => String(stop.id) === candidateId || String(stop.anchor?.treeId ?? '') === candidateId)) {
    return walkPlan;
  }
  return fromCustomStops([...existing, stopOrTree], {
    id: `custom-${walkPlan?.sourceTrailId ?? walkPlan?.id ?? 'walk'}`,
    title: walkPlan?.origin === 'reviewed' ? `${walkPlan.title} (custom copy)` : walkPlan?.title,
    themeId: walkPlan?.themeId,
    shape: walkPlan?.shape,
    sourceTrailId: walkPlan?.sourceTrailId ?? null,
    stopOrderVersion: (Number(walkPlan?.stopOrderVersion) || 0) + 1
  });
}
