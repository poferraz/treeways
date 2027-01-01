/**
 * Normalizes a stop anchor from either a reviewed clusterStop (`stop.anchor`) or a plain tree/point.
 * Kept standalone so lightweight services (`platform.js`) do not pull full walk planning into cold startup.
 * @param {Record<string, any>} stop
 */
export function normalizeStopAnchor(stop) {
  const source = stop?.anchor && typeof stop.anchor === 'object' ? stop.anchor : stop;
  const latitude = Number(source?.latitude ?? source?.lat);
  const longitude = Number(source?.longitude ?? source?.lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new TypeError('Walk stop requires valid latitude and longitude');
  }
  const treeId = source?.treeId ?? stop?.treeId ?? (stop?.commonName ? String(stop.id) : null);
  return {
    latitude,
    longitude,
    treeId: treeId != null ? String(treeId) : null
  };
}
