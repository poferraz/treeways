import { decodeTreePack } from './tree-pack.js';
import { createSearchIndex, search, searchGrouped } from './search-index.js';
import { createSpatialIndex, distanceMeters, nearest, queryBounds, queryRadius } from './spatial-index.js';
import { matchesIntentFilter } from '../domain/tree-categories.js';
import { toFeature } from '../domain/tree.js';

// Idempotent singleton state guards against WebKit re-evaluating a worker entry URL
// if a dynamic import() ever resolves back to the worker module graph.
const state = (globalThis.__treewaysWorkerState ??= {
  trees: [],
  byId: new Map(),
  searchIndex: [],
  spatialIndex: createSpatialIndex([]),
  trails: [],
  trailMembership: {}
});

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
  state.trees = decodeTreePack(pack);
  state.trails = pack.trails ?? [];
  state.trailMembership = pack.trailMembership ?? {};
  state.byId = new Map(state.trees.map(tree => [tree.id, tree]));
  state.searchIndex = createSearchIndex(state.trees);
  state.spatialIndex = createSpatialIndex(state.trees);
  return {
    count: state.trees.length,
    packKind: pack.packKind ?? 'complete',
    trails: state.trails,
    trailMembershipCount: Object.keys(state.trailMembership).length,
    highlightSelection: pack.highlightSelection ?? null
  };
}

function queryViewportFeatures(bounds, intentId = 'all', limit = 6509) {
  const matches = queryBounds(state.spatialIndex, bounds, tree => matchesIntentFilter(tree, intentId));
  const slice = matches.length > limit ? matches.slice(0, limit) : matches;
  return {
    type: 'FeatureCollection',
    totalMatched: matches.length,
    features: slice.map(toFeature)
  };
}

function queryNearby(origin, radiusM = 800, intentId = 'all', limit = 12) {
  const filter = tree => matchesIntentFilter(tree, intentId);
  const matches = queryRadius(state.spatialIndex, origin, radiusM, filter);
  if (matches.length === 0) {
    const fallback = nearest(state.spatialIndex, origin, limit, filter);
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
  const tree = state.byId.get(String(treeId)) ?? null;
  if (!tree) return null;
  const trailIds = state.trailMembership[String(treeId)] ?? [];
  const localPool = queryRadius(state.spatialIndex, tree, 600);
  const [{ buildFieldGuideProfile }, { selectNextDestinations }] = await Promise.all([
    import('../domain/field-guide.js'),
    import('../domain/continuation.js')
  ]);
  return {
    tree,
    trailIds,
    fieldGuide: buildFieldGuideProfile(tree, trailIds, origin),
    nextDestinations: selectNextDestinations(tree, localPool, state.trails, trailIds, origin)
  };
}

if (!globalThis.__treewaysWorkerBound) {
  globalThis.__treewaysWorkerBound = true;
  self.onmessage = async ({ data: { id, method, args = [] } }) => {
    try {
      let result;
      if (method === 'loadCity') result = await loadCity(...args);
      else if (method === 'search') result = search(state.searchIndex, ...args);
      else if (method === 'getSpeciesMatches') result = searchGrouped(state.searchIndex, state.trails, ...args);
      else if (method === 'nearest') result = nearest(state.spatialIndex, ...args);
      else if (method === 'queryBounds') result = queryBounds(state.spatialIndex, ...args);
      else if (method === 'queryViewportFeatures') result = queryViewportFeatures(...args);
      else if (method === 'queryNearby') result = queryNearby(...args);
      else if (method === 'generateWalk') {
        const { generateWalkAroundOrigin } = await import('../domain/walk-generator.js');
        result = generateWalkAroundOrigin(state.trees, args[0], args[1]);
      } else if (method === 'getTreeContext') result = await getTreeContext(...args);
      else if (method === 'getTree') result = state.byId.get(String(args[0])) ?? null;
      else throw new TypeError(`Unknown worker method: ${method}`);
      reply(id, result);
    } catch (error) {
      reply(id, null, error);
    }
  };
}
