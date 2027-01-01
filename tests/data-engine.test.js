import { describe, expect, it } from 'vitest';
import { createSearchIndex, search, searchGrouped } from '../src/data/search-index.js';
import { createSpatialIndex, nearest, queryBounds, queryRadius } from '../src/data/spatial-index.js';

const trees = [
  { id: '1', commonName: 'Common Apple', genus: 'Malus', species: 'domestica', cultivar: 'Honeycrisp', longitude: -123.1, latitude: 49.25 },
  { id: '2', commonName: 'Kwanzan Cherry', genus: 'Prunus', species: 'serrulata', cultivar: 'Kwanzan', longitude: -123.101, latitude: 49.2505 },
  { id: '3', commonName: 'Far Oak', genus: 'Quercus', species: 'palustris', cultivar: null, longitude: -123.22, latitude: 49.31 }
];

const trails = [
  { id: 'mount-pleasant-cherry-blossoms', name: 'Cherry blossoms in Mount Pleasant', neighbourhoodName: 'Mount Pleasant', theme: { id: 'cherry-blossoms', displayName: 'Cherry blossoms' } }
];

describe('data indexes', () => {
  it('finds species and cultivar names without returning whole collections', () => {
    const index = createSearchIndex(trees);
    expect(search(index, 'malus')).toEqual([trees[0]]);
    expect(search(index, 'kwanzan')).toEqual([trees[1]]);
    const grouped = searchGrouped(index, trails, 'cherry', { latitude: 49.25, longitude: -123.1 }, 5);
    expect(grouped.species).toHaveLength(1);
    expect(grouped.specimens[0].id).toBe('2');
    expect(grouped.trails[0].id).toBe('mount-pleasant-cherry-blossoms');
  });

  it('queries nearest, radius, and bounding-box results via spatial grid and plain array', () => {
    const grid = createSpatialIndex(trees);
    expect(nearest(grid, { longitude: -123.1002, latitude: 49.2501 }).tree.id).toBe('1');
    expect(queryBounds(grid, [-123.11, 49.24, -123.09, 49.26]).map(t => t.id).sort()).toEqual(['1', '2']);
    expect(queryBounds(trees, [-123.11, 49.24, -123.09, 49.26]).map(t => t.id).sort()).toEqual(['1', '2']);
    expect(queryRadius(grid, { latitude: 49.25, longitude: -123.1 }, 200).map(t => t.id).sort()).toEqual(['1', '2']);
  });
});
