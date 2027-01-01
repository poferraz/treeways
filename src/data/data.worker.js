import { decodeTreePack } from './tree-pack.js';
import { createSearchIndex, search, searchGrouped } from './search-index.js';
import { createSpatialIndex, distanceMeters, nearest, queryBounds, queryRadius } from './spatial-index.js';
import { matchesIntentFilter } from '../domain/tree-categories.js';
import { toFeature } from '../domain/tree.js';

let trees = [];
let byId = new Map();
let searchIndex = [];
let spatialIndex = createSpatialIndex([]);
let trails = [];
let trailMembership = {};

function reply(id, result, error) {
  if (error) {
    // Preserve the full error shape across postMessage so the main thread can
    // show meaningful failures. postMessage's structured clone only keeps
    // {name, message} from Error instances, so we capture the rest explicitly.
    postMessage({
      id,
      result,
      error: {
        name: error.name ?? 'Error',
        message: error.message ?? String(error),
        stack: error.stack ?? null,
        cause: error.cause ?? null
      }
    });
  } else {
    postMessage({ id, result });
  }
}

async function loadCity(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load city pack (${response.status})`);
  const pack = await response.json();
  trees = decodeTreePack(pack);
  trails = pack.trails ?? [];
  trailMembership = pack.trailMembership ?? {};
  byId = new Map(trees.map(tree => [tree.id, tree]));
  searchIndex = createSearchIndex(trees);
  spatialIndex = createSpatialIndex(trees);
  return {
    count: trees.length,
    packKind: pack.packKind ?? 'complete',
    trails,
    trailMembershipCount: Object.keys(trailMembership).length,
    highlightSelection: pack.highlightSelection ?? null
  };
}

function queryViewportFeatures(bounds, intentId = 'all', limit = 6509) {
  const matches = queryBounds(spatialIndex, bounds, tree => matchesIntentFilter(tree, intentId));
  const slice = matches.length > limit ? matches.slice(0, limit) : matches;
  return {
    type: 'FeatureCollection',
    totalMatched: matches.length,
    features: slice.map(toFeature)
  };
}

function queryNearby(origin, radiusM = 800, intentId = 'all', limit = 12) {
  const filter = tree => matchesIntentFilter(tree, intentId);
  const matches = queryRadius(spatialIndex, origin, radiusM, filter);
  if (matches.length === 0) {
    const fallback = nearest(spatialIndex, origin, limit, filter);
    return {
      totalMatched: fallback.length,
      items: fallback.map(({ tree, distance }) => ({ ...tree, distance: Math.round(distance) }))
    };
  }
  return {
    totalMatched: matches.length,
    items: matches
      .map(tree => ({ ...tree, distance: Math.round(distanceMeters(origin, tree)) }))
      .sort((a, b) => a.distance - b.distance || String(a.id).localeCompare(String(b.id)))
      .slice(0, limit)
  };
}

async function getTreeContext(treeId, origin = null) {
  const tree = byId.get(String(treeId)) ?? null;
  if (!tree) return null;
  const trailIds = trailMembership[String(treeId)] ?? [];
  const localPool = queryRadius(spatialIndex, tree, 600);
  const [{ buildFieldGuideProfile }, { selectNextDestinations }] = await Promise.all([
    import('../domain/field-guide.js'),
    import('../domain/continuation.js')
  ]);
  return {
    tree,
    trailIds,
    fieldGuide: buildFieldGuideProfile(tree, trailIds, origin),
    nextDestinations: selectNextDestinations(tree, localPool, trails, trailIds, origin)
  };
}

self.onmessage = async ({ data: { id, method, args = [] } }) => {
  try {
    let result;
    if (method === 'loadCity') result = await loadCity(...args);
    else if (method === 'search') result = search(searchIndex, ...args);
    else if (method === 'getSpeciesMatches') result = searchGrouped(searchIndex, trails, ...args);
    else if (method === 'nearest') result = nearest(spatialIndex, ...args);
    else if (method === 'queryBounds') result = queryBounds(spatialIndex, ...args);
    else if (method === 'queryViewportFeatures') result = queryViewportFeatures(...args);
    else if (method === 'queryNearby') result = queryNearby(...args);
    else if (method === 'generateWalk') {
      const { generateWalkAroundOrigin } = await import('../domain/walk-generator.js');
      result = generateWalkAroundOrigin(trees, args[0], args[1]);
    } else if (method === 'getTreeContext') result = await getTreeContext(...args);
    else if (method === 'getTree') result = byId.get(String(args[0])) ?? null;
    else throw new TypeError(`Unknown worker method: ${method}`);
    reply(id, result);
  } catch (error) {
    reply(id, null, error);
  }
};
