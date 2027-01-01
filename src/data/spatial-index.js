const METERS_PER_DEGREE = 111_320;
const DEFAULT_CELL_SIZE_M = 100;

function cellCoords(latitude, longitude, cellSizeM, refLat = latitude) {
  const lonScale = METERS_PER_DEGREE * Math.max(0.01, Math.cos((refLat * Math.PI) / 180));
  return [
    Math.floor((longitude * lonScale) / cellSizeM),
    Math.floor((latitude * METERS_PER_DEGREE) / cellSizeM)
  ];
}

function cellKey(x, y) {
  return `${x}:${y}`;
}

export function distanceMeters(from, tree) {
  const x = (tree.longitude - from.longitude) * METERS_PER_DEGREE * Math.cos(((tree.latitude + from.latitude) / 2) * Math.PI / 180);
  const y = (tree.latitude - from.latitude) * METERS_PER_DEGREE;
  return Math.hypot(x, y);
}

/**
 * Builds a ~100 m cell-bucket spatial grid for fast radius and viewport queries.
 * @param {Array<Record<string, any>>} trees
 * @param {number} [cellSizeM]
 */
export function createSpatialIndex(trees, cellSizeM = DEFAULT_CELL_SIZE_M) {
  const items = Array.isArray(trees) ? [...trees] : [];
  const validLats = items.map(item => Number(item.latitude)).filter(Number.isFinite);
  const refLat = validLats.length
    ? validLats.reduce((sum, lat) => sum + lat, 0) / validLats.length
    : 49.25;
  const buckets = new Map();
  for (const tree of items) {
    const lat = Number(tree.latitude);
    const lon = Number(tree.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const [x, y] = cellCoords(lat, lon, cellSizeM, refLat);
    const key = cellKey(x, y);
    const list = buckets.get(key);
    if (list) list.push(tree);
    else buckets.set(key, [tree]);
  }
  return { items, buckets, cellSizeM, refLat };
}

function isGridIndex(index) {
  return Boolean(index && !Array.isArray(index) && index.buckets instanceof Map);
}

export function queryBounds(index, [west, south, east, north], filterFn = null) {
  if (!isGridIndex(index)) {
    const list = Array.isArray(index) ? index : [];
    return list.filter(tree =>
      tree.longitude >= west && tree.longitude <= east &&
      tree.latitude >= south && tree.latitude <= north &&
      (!filterFn || filterFn(tree))
    );
  }
  const [minX, minY] = cellCoords(south, west, index.cellSizeM, index.refLat);
  const [maxX, maxY] = cellCoords(north, east, index.cellSizeM, index.refLat);
  const cells = (maxX - minX + 1) * (maxY - minY + 1);
  if (cells > index.buckets.size * 2) {
    return index.items.filter(tree =>
      tree.longitude >= west && tree.longitude <= east &&
      tree.latitude >= south && tree.latitude <= north &&
      (!filterFn || filterFn(tree))
    );
  }
  const results = [];
  for (let x = minX; x <= maxX; x += 1) {
    for (let y = minY; y <= maxY; y += 1) {
      const bucket = index.buckets.get(cellKey(x, y));
      if (!bucket) continue;
      for (const tree of bucket) {
        if (
          tree.longitude >= west && tree.longitude <= east &&
          tree.latitude >= south && tree.latitude <= north &&
          (!filterFn || filterFn(tree))
        ) {
          results.push(tree);
        }
      }
    }
  }
  return results;
}

export function queryRadius(index, origin, radiusM, filterFn = null) {
  const latDelta = radiusM / METERS_PER_DEGREE;
  const lonScale = METERS_PER_DEGREE * Math.max(0.01, Math.cos((origin.latitude * Math.PI) / 180));
  const lonDelta = radiusM / lonScale;
  const candidates = queryBounds(
    index,
    [origin.longitude - lonDelta, origin.latitude - latDelta, origin.longitude + lonDelta, origin.latitude + latDelta],
    filterFn
  );
  return candidates.filter(tree => distanceMeters(origin, tree) <= radiusM);
}

export function nearest(index, point, limit = 1, filterFn = null) {
  const items = isGridIndex(index) ? index.items : (Array.isArray(index) ? index : []);
  if (limit === 1 && !filterFn) {
    if (isGridIndex(index) && items.length > 0) {
      for (const radius of [200, 600, 1500, 4000]) {
        const hit = queryRadius(index, point, radius);
        if (hit.length) {
          return hit.reduce((best, tree) => {
            const distance = distanceMeters(point, tree);
            return !best || distance < best.distance ? { tree, distance } : best;
          }, null);
        }
      }
    }
    return items.reduce((best, tree) => {
      const distance = distanceMeters(point, tree);
      return !best || distance < best.distance ? { tree, distance } : best;
    }, null);
  }
  const pool = filterFn ? items.filter(filterFn) : items;
  return pool
    .map(tree => ({ tree, distance: distanceMeters(point, tree) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}
