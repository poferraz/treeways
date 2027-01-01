import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createAppShell } from '../src/ui/app-shell.js';
import { renderWalkPanel } from '../src/ui/walk-panel.js';
import { renderTrailDetail } from '../src/ui/trail-browser.js';
import { renderOnboardingGuide } from '../src/ui/onboarding-guide.js';

beforeEach(() => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn() })));
});

describe('app shell, walk cancel, and onboarding guide controls', () => {
  it('exposes split route capsule cancel and onboarding guide triggers in the shell', () => {
    const shell = createAppShell();
    expect(shell.routeCapsuleGroup.hidden).toBe(true);
    expect(shell.routeCapsuleGroup.contains(shell.routeCapsule)).toBe(true);
    expect(shell.routeCapsuleGroup.contains(shell.routeCapsuleClear)).toBe(true);
    expect(shell.routeCapsuleClear.getAttribute('aria-label')).toBe('Cancel active walk');
    expect(shell.guideMenuBtn.textContent).toBe('How Treeways works');
    expect(shell.microGuideOpen.textContent).toBe('Guide');
    expect(shell.microGuideOpen.getAttribute('aria-label')).toBe('How Treeways works');
  });

  it('places a single Clear walk button inside the walk panel top bar', () => {
    const root = document.createElement('div');
    const onBack = vi.fn();
    const onClear = vi.fn();
    renderWalkPanel(root, {
      title: 'Test Loop',
      origin: 'generated',
      shape: 'loop',
      distanceM: 1200,
      distanceKind: 'estimated-grid',
      durationMinutesEst: 15,
      stops: [{ id: '1', label: 'Stop 1', latitude: 49.26, longitude: -123.12, memberTreeIds: ['1'] }]
    }, { onBack, onClear });

    const topBar = root.querySelector('.walk-top-bar');
    expect(topBar).not.toBeNull();
    const clearButtons = Array.from(root.querySelectorAll('button')).filter(b => b.textContent.includes('Clear walk'));
    expect(clearButtons).toHaveLength(1);
    expect(topBar.contains(clearButtons[0])).toBe(true);
    clearButtons[0].click();
    expect(onClear).toHaveBeenCalledOnce();
    topBar.querySelector('.back-button').click();
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('renders Clear walk in trail detail header when onClear is provided', () => {
    const root = document.createElement('div');
    const onClear = vi.fn();
    renderTrailDetail(root, {
      id: 'mount-pleasant',
      name: 'Cherry blossoms in Mount Pleasant',
      neighbourhoodName: 'Mount Pleasant',
      theme: { displayName: 'Cherry blossoms' },
      narrative: 'A reviewed blossom loop.',
      shape: 'loop',
      route: { distanceM: 6100, anchorOrder: ['s1'], provenance: { attribution: 'ORS' } },
      review: { reviewer: 'Reviewer', reviewedAt: '2026-04-01' },
      clusterStops: [{
        id: 's1',
        locationLabel: 'Stop 1',
        anchor: { latitude: 49.26, longitude: -123.1 },
        totalTreeCount: 10,
        themeTreeCount: 5,
        diversityCount: 3,
        memberTreeIds: ['t1']
      }]
    }, { onBack: vi.fn(), onClear });

    const topBar = root.querySelector('.walk-top-bar');
    expect(topBar).not.toBeNull();
    const clearBtn = topBar.querySelector('.btn-clear-inline');
    expect(clearBtn).not.toBeNull();
    clearBtn.click();
    expect(onClear).toHaveBeenCalledOnce();
  });

  it('renders the 3-step onboarding guide with unboxed honesty notice and done action', () => {
    const root = document.createElement('div');
    const onDone = vi.fn();
    renderOnboardingGuide(root, { onDone });

    expect(root.querySelector('h1').textContent).toBe('How Treeways works');
    expect(root.querySelectorAll('.guide-steps li')).toHaveLength(3);
    expect(root.querySelector('.caution-band').textContent).toContain('not human reviewed');
    const doneBtn = root.querySelector('.guide-done-btn');
    expect(doneBtn.textContent).toBe('Start exploring');
    doneBtn.click();
    expect(onDone).toHaveBeenCalledOnce();
  });
});
