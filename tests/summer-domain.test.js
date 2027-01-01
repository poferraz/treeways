import { describe, expect, it } from 'vitest';
import { normalizeCultivar, normalizeTree, toFeature } from '../src/domain/tree.js';
import { INTENT_FILTERS, matchesIntentFilter } from '../src/domain/tree-categories.js';
import {
  PROVENANCE_BADGES,
  flipGeneratedLoopDirection,
  forkAsCustomPlan,
  fromCustomStops,
  fromReviewedTrail,
  reorderPlanStop
} from '../src/domain/walk-plan.js';
import { extractArterialCorridor, generateWalkAroundOrigin } from '../src/domain/walk-generator.js';
import {
  GENUS_RECOGNITION_NOTES,
  buildFieldGuideProfile,
  formatScientificName,
  formatStreetBlock,
  shouldShowPhenologyTimeline,
  shouldShowStreetTreeCaution
} from '../src/domain/field-guide.js';
import { selectNextDestinations } from '../src/domain/continuation.js';

const origin = { latitude: 49.261, longitude: -123.095 };

const sampleTrees = [
  normalizeTree({ id: 't1', latitude: 49.2615, longitude: -123.0945, commonName: 'KWANZAN CHERRY', genus: 'PRUNUS', species: 'SERRULATA', cultivar: 'KWANZAN', heightM: 11.4, diameterCm: 43.2, address: '1803 E 10TH AV' }),
  normalizeTree({ id: 't2', latitude: 49.2616, longitude: -123.0944, commonName: 'KWANZAN CHERRY', genus: 'PRUNUS', species: 'SERRULATA', cultivar: 'KWANZAN', heightM: 10.2, diameterCm: 38.0, address: '1811 E 10TH AV' }),
  normalizeTree({ id: 't3', latitude: 49.2617, longitude: -123.0943, commonName: 'KWANZAN CHERRY', genus: 'PRUNUS', species: 'SERRULATA', cultivar: 'NONE', heightM: 9.8, diameterCm: 35.0, address: '1819 E 10TH AV' }),
  normalizeTree({ id: 't4', latitude: 49.2624, longitude: -123.0932, commonName: 'MAGNOLIA', genus: 'MAGNOLIA', species: 'SOULANGEANA', heightM: 8.5, diameterCm: 29.0, address: '2604 FRASER ST' }),
  normalizeTree({ id: 't5', latitude: 49.2625, longitude: -123.0931, commonName: 'COMMON APPLE', genus: 'MALUS', species: 'DOMESTICA', heightM: 7.4, diameterCm: 24.0, address: '1902 E 9TH AV' }),
  normalizeTree({ id: 't6', latitude: 49.2602, longitude: -123.0933, commonName: 'RED MAPLE', genus: 'ACER', species: 'RUBRUM', heightM: 22.0, diameterCm: 104.0, address: '2800 GUELPH ST' }),
  normalizeTree({ id: 't7', latitude: 49.2603, longitude: -123.0962, commonName: 'LONDON PLANE', genus: 'PLATANUS', species: 'ACERIFOLIA   X', cultivar: 'BLOODGOOD', heightM: 18.0, diameterCm: 88.0, address: '1700 E 11TH AV' }),
  normalizeTree({ id: 't8', latitude: 49.2630, longitude: -123.0950, commonName: 'KWANZAN CHERRY', genus: 'PRUNUS', species: 'SERRULATA', cultivar: 'KWANZAN', heightM: 11.0, diameterCm: 40.0, address: '2400 E BROADWAY' })
];

const sampleTrail = {
  id: 'mount-pleasant-cherry-blossoms',
  name: 'Cherry blossoms in Mount Pleasant',
  neighbourhoodName: 'Mount Pleasant',
  theme: { id: 'cherry-blossoms', displayName: 'Cherry blossoms' },
  shape: 'loop',
  narrative: 'Five cherry-blossom areas in Mount Pleasant.',
  clusterStops: [
    { id: 's1', locationLabel: '1800 block of E 10th Ave', radiusM: 70, anchor: { treeId: 't1', latitude: 49.2615, longitude: -123.0945 }, memberTreeIds: ['t1', 't2'], themeTreeIds: ['t1', 't2'] },
    { id: 's2', locationLabel: '2600 block of Fraser St', radiusM: 70, anchor: { treeId: 't4', latitude: 49.2624, longitude: -123.0932 }, memberTreeIds: ['t4'], themeTreeIds: ['t4'] },
    { id: 's3', locationLabel: '2800 block of Guelph St', radiusM: 70, anchor: { treeId: 't6', latitude: 49.2602, longitude: -123.0933 }, memberTreeIds: ['t6'], themeTreeIds: ['t6'] }
  ],
  route: {
    anchorOrder: ['s1', 's2', 's3', 's1'],
    distanceM: 1450,
    durationS: 1080,
    geometry: { type: 'LineString', coordinates: [[-123.0945, 49.2615], [-123.0932, 49.2624], [-123.0933, 49.2602], [-123.0945, 49.2615]] }
  }
};

describe('cultivar & intent filters', () => {
  it('strips NONE cultivars and preserves real cultivars on features', () => {
    expect(normalizeCultivar('NONE')).toBeNull();
    expect(normalizeCultivar("'NONE'")).toBeNull();
    expect(normalizeCultivar(" 'KWANZAN' ")).toBe('KWANZAN');
    expect(formatScientificName({ genus: 'MALUS', species: 'DOMESTICA', cultivar: "O'MALLEY" })).toBe("Malus domestica 'O'malley'");
    expect(toFeature(sampleTrees[0]).properties.cultivar).toBe('KWANZAN');
    expect(toFeature(sampleTrees[2]).properties.cultivar).toBeNull();
  });

  it('supports all 6 canonical intent chips locally', () => {
    expect(INTENT_FILTERS).toHaveLength(6);
    expect(matchesIntentFilter(sampleTrees[0], 'blossoms')).toBe(true);
    expect(matchesIntentFilter(sampleTrees[0], 'cherries')).toBe(true);
    expect(matchesIntentFilter(sampleTrees[4], 'fruit')).toBe(true);
    expect(matchesIntentFilter(sampleTrees[5], 'maples')).toBe(true);
    expect(matchesIntentFilter(sampleTrees[5], 'big-shade')).toBe(true);
    expect(matchesIntentFilter(sampleTrees[4], 'maples')).toBe(false);
  });
});

describe('unified WalkPlan & 2-tap WalkGenerator', () => {
  it('keeps reviewed provenance intact until edited, then strips it immediately', () => {
    const reviewed = fromReviewedTrail(sampleTrail);
    expect(reviewed.origin).toBe('reviewed');
    expect(reviewed.provenanceBadge).toBe(PROVENANCE_BADGES.reviewed);
    expect(reviewed.distanceKind).toBe('routed-ors');

    const forked = forkAsCustomPlan(reviewed);
    expect(forked.origin).toBe('custom');
    expect(forked.provenanceBadge).toBe(PROVENANCE_BADGES.custom);
    expect(forked.safetyNotes).toBe('unknown');

    const moved = reorderPlanStop(reviewed, 0, 1);
    expect(moved.origin).toBe('custom');
    expect(moved.stopOrderVersion).toBeGreaterThan(reviewed.stopOrderVersion);
    expect(moved.stops[0].id).toBe('s2');

    const customFromRawTrees = fromCustomStops([sampleTrees[0], sampleTrees[3]]);
    expect(customFromRawTrees.geometry.coordinates).toHaveLength(2);
    expect(customFromRawTrees.distanceM).toBeGreaterThan(0);
  });

  it('generates a client-side non-reviewed loop and supports CW/CCW flip', () => {
    expect(extractArterialCorridor('2400 E BROADWAY')).toBe('BROADWAY');
    expect(extractArterialCorridor('1803 E 10TH AV')).toBeNull();

    const plan = generateWalkAroundOrigin(sampleTrees, origin, { durationMinutes: 15, intentId: 'blossoms', direction: 'cw' });
    expect(plan).toBeTruthy();
    expect(plan.origin).toBe('generated');
    expect(plan.provenanceBadge).toBe(PROVENANCE_BADGES.generated);
    expect(plan.distanceKind).toBe('estimated-grid');
    expect(plan.stops.length).toBeGreaterThanOrEqual(2);
    expect(plan.safetyNotes).toBe('unknown');
    expect(plan.rightOfAccess).toBe('unknown');

    const flipped = flipGeneratedLoopDirection(plan);
    expect(flipped.stopOrderVersion).toBe(plan.stopOrderVersion + 1);
    expect(flipped.direction).toBe('ccw');
    if (plan.stops.length >= 3) {
      expect(flipped.stops[1].id).toBe(plan.stops[plan.stops.length - 1].id);
    }

    const flippedReviewed = flipGeneratedLoopDirection(fromReviewedTrail(sampleTrail));
    expect(flippedReviewed.origin).toBe('custom');
    expect(flippedReviewed.provenanceBadge).toBe(PROVENANCE_BADGES.custom);
  });
});

describe('field-guide storytelling & continuation', () => {
  it('formats scientific names, cultivars, Title Case blocks, and suppresses empty phenology bars', () => {
    expect(formatStreetBlock('1803 E 1ST AV')).toBe('1803 E 1st Ave');
    expect(formatScientificName(sampleTrees[0])).toBe("Prunus serrulata 'Kwanzan'");
    expect(formatScientificName(sampleTrees[2])).toBe('Prunus serrulata');
    expect(formatScientificName(sampleTrees[6])).toBe("Platanus × acerifolia 'Bloodgood'");
    expect(Object.keys(GENUS_RECOGNITION_NOTES).length).toBeGreaterThanOrEqual(26);
    const forbiddenClaims = /\b(january|february|march|april|may|june|july|august|september|october|november|december|edible|safe to eat|harvestable)\b/i;
    for (const [genus, cue] of Object.entries(GENUS_RECOGNITION_NOTES)) {
      expect(JSON.stringify(cue), `genus ${genus}`).not.toMatch(forbiddenClaims);
    }
    expect(shouldShowPhenologyTimeline(sampleTrees[0])).toBe(false);
    expect(shouldShowStreetTreeCaution(sampleTrees[4])).toBe(true);
    expect(shouldShowStreetTreeCaution(sampleTrees[5])).toBe(false);

    const profile = buildFieldGuideProfile(sampleTrees[0], ['mount-pleasant-cherry-blossoms'], origin);
    expect(profile.roleEyebrow).toBe('Flowering family · Reviewed trail tree');
    expect(profile.showPhenologyTimeline).toBe(false);
    expect(profile.size.heightComparison).toBe('3-storey building');
    expect(profile.recognition.familyCue).toContain('cherry');
  });

  it('computes sister specimens, nearby cluster, and exact trail membership', () => {
    const next = selectNextDestinations(sampleTrees[0], sampleTrees, [sampleTrail], ['mount-pleasant-cherry-blossoms'], origin);
    expect(next.sisterSpecimens.map(item => item.id)).toContain('t2');
    expect(next.sisterSpecimens.map(item => item.id)).not.toContain('t1');
    expect(next.matchingTrails[0].id).toBe('mount-pleasant-cherry-blossoms');
    expect(next.nearbyBlockCluster.count).toBeGreaterThanOrEqual(2);
  });
});
