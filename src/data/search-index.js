import { distanceMeters } from './spatial-index.js';

const searchable = tree =>
  `${tree.commonName} ${tree.genus} ${tree.species} ${tree.cultivar ?? ''} ${tree.address ?? ''}`.toLocaleLowerCase();

export function createSearchIndex(trees) {
  return trees.map(tree => ({ tree, text: searchable(tree) }));
}

export function search(index, query, limit = 20) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return terms.length
    ? index.filter(entry => terms.every(term => entry.text.includes(term))).slice(0, limit).map(entry => entry.tree)
    : [];
}

/**
 * Groups combobox results cleanly into species, nearby specimens, and reviewed trails (max 5/group).
 * @param {Array<{ tree: Record<string, any>, text: string }>} index
 * @param {Array<Record<string, any>>} trails
 * @param {string} query
 * @param {{ latitude: number, longitude: number } | null} [origin]
 * @param {number} [limitPerGroup]
 */
export function searchGrouped(index, trails = [], query = '', origin = null, limitPerGroup = 5) {
  const terms = String(query ?? '').trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return { species: [], specimens: [], trails: [] };

  const matchedTrees = index
    .filter(entry => terms.every(term => entry.text.includes(term)))
    .map(entry => entry.tree);

  const speciesMap = new Map();
  for (const tree of matchedTrees) {
    const key = `${String(tree.genus ?? '').toUpperCase()}:${String(tree.species ?? '').toUpperCase()}:${String(tree.cultivar ?? '').toUpperCase()}`;
    const existing = speciesMap.get(key);
    if (existing) existing.count += 1;
    else {
      speciesMap.set(key, {
        key,
        commonName: tree.commonName,
        genus: tree.genus,
        species: tree.species,
        cultivar: tree.cultivar ?? null,
        count: 1,
        sampleTreeId: String(tree.id)
      });
    }
  }
  const species = [...speciesMap.values()]
    .sort((a, b) => b.count - a.count || a.commonName.localeCompare(b.commonName))
    .slice(0, limitPerGroup);

  const specimens = [...matchedTrees]
    .map(tree => /** @type {Record<string, any>} */ ({
      ...tree,
      distance: origin ? Math.round(distanceMeters(origin, tree)) : null
    }))
    .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity) || String(a.id).localeCompare(String(b.id)))
    .slice(0, limitPerGroup);

  const matchedTrails = (trails ?? [])
    .filter(trail => {
      const hay = `${trail.name} ${trail.neighbourhoodName ?? ''} ${trail.theme?.displayName ?? ''}`.toLocaleLowerCase();
      return terms.every(term => hay.includes(term));
    })
    .slice(0, limitPerGroup)
    .map(trail => ({
      id: String(trail.id),
      name: trail.name,
      neighbourhoodName: trail.neighbourhoodName,
      theme: trail.theme
    }));

  return { species, specimens, trails: matchedTrails };
}
