import { describe, expect, it, vi } from 'vitest';
import { renderFieldGuidePanel } from '../src/ui/field-guide-panel.js';
import { renderWalkPanel } from '../src/ui/walk-panel.js';
import { renderA2hsCoach } from '../src/ui/a2hs-coach.js';

describe('Angle 5 UI panels', () => {
  it('renders Field Guide with P13 honesty, street-tree caution, and continuation callbacks', () => {
    const root = document.createElement('div');
    const onSelectTree = vi.fn();
    const onOpenTrail = vi.fn();
    const onStartLoopHere = vi.fn();
    renderFieldGuidePanel(root, {
      tree: { id: '100', commonName: 'KWANZAN CHERRY', latitude: 49.25, longitude: -123.10 },
      fieldGuide: {
        roleEyebrow: 'Flowering family · Reviewed trail tree',
        scientificDisplay: "Prunus serrulata 'Kwanzan'",
        streetBlock: '1803 E 1st Ave',
        distanceM: 240,
        bearing: 'north-west',
        size: { heightLabel: '11.4 m', heightComparison: '3-storey building', dbhLabel: '43 cm DBH', dbhComparison: 'arm-span hug' },
        recognition: { habit: 'Vase-shaped crown', bark: 'Smooth chestnut', leaf: 'Serrated' },
        showPhenologyTimeline: false,
        showStreetTreeCaution: true,
        cautionCopy: 'Public street trees are exposed to urban road runoff and are not verified safe to eat or harvest.'
      },
      nextDestinations: {
        sisterSpecimens: [{ id: '101', distanceM: 180, bearingText: 'NE' }],
        matchingTrails: [{ id: 'mount-pleasant', name: 'Mount Pleasant Blossom Trail', distanceToTrailheadM: 1900 }],
        nearbyBlockCluster: { count: 8, treeIds: ['1', '2'], radiusM: 120 }
      }
    }, { onSelectTree, onOpenTrail, onStartLoopHere });

    expect(root.querySelector('.phenology-band')).toBeNull();
    expect(root.textContent).toContain('Seasonal bloom dates not yet recorded in dataset.');
    expect(root.textContent).toContain('not verified safe to eat or harvest');
    expect(root.textContent).toContain('Where else can I go?');
    expect(root.textContent).toContain('HUMAN-REVIEWED');

    root.querySelectorAll('.continuation-row')[0].click();
    root.querySelectorAll('.continuation-row')[1].click();
    root.querySelectorAll('.continuation-row')[2].click();
    expect(onSelectTree).toHaveBeenCalledWith('101');
    expect(onOpenTrail).toHaveBeenCalledWith('mount-pleasant');
    expect(onStartLoopHere).toHaveBeenCalledTimes(1);
  });

  it('renders WalkPlan panel with unreviewed band, flip/customize, and 3-corner Google disclosure', () => {
    const root = document.createElement('div');
    const onFlip = vi.fn();
    const onCustomize = vi.fn();
    const stops = Array.from({ length: 5 }, (_, i) => ({
      id: `s-${i}`,
      label: `Stop ${i + 1}`,
      anchor: { latitude: 49.25 + i * 0.002, longitude: -123.1 + i * 0.002 },
      memberTreeIds: ['1', '2', '3']
    }));
    renderWalkPanel(root, {
      id: 'gen-1',
      origin: 'generated',
      title: 'Blossoms nearby',
      shape: 'loop',
      distanceM: 1100,
      distanceKind: 'estimated-grid',
      durationMinutesEst: 15,
      provenanceBadge: 'Auto-suggested loop · Not human reviewed',
      stops
    }, { onFlip, onCustomize });

    expect(root.querySelector('.provenance-band.is-unreviewed')).not.toBeNull();
    expect(root.textContent).toContain('~1.1 km est. (grid)');
    expect(root.textContent).toContain('Google Maps (3 corners)');
    expect(root.textContent).toContain('3 key corners sent to Google Maps');
    root.querySelector('button.btn-secondary').click();
    expect(onFlip).toHaveBeenCalledTimes(1);
  });

  it('renders iOS Safari 3-step A2HS coach and Chromium install button', () => {
    const root = document.createElement('div');
    const onDismiss = vi.fn();
    renderA2hsCoach(root, { isIosSafari: true, canPromptInstall: false, onDismiss });
    expect(root.textContent).toContain('Tap Share');
    expect(root.textContent).toContain('Open as Web App');
    root.querySelector('.btn-secondary').click();
    expect(onDismiss).toHaveBeenCalledTimes(1);

    const onInstall = vi.fn();
    renderA2hsCoach(root, { isIosSafari: false, canPromptInstall: true, onInstall });
    expect(root.textContent).toContain('Install Treeways');
    root.querySelector('.btn-primary').click();
    expect(onInstall).toHaveBeenCalledTimes(1);
  });
});
