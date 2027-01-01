import { describe, expect, it, vi } from 'vitest';
import { THEME_COLORS, buildMapHandoffLinks, createWebPlatformAdapter } from '../src/services/platform.js';

const fiveStopLoop = {
  shape: 'loop',
  stops: [
    { anchor: { latitude: 49.261, longitude: -123.095 } },
    { anchor: { latitude: 49.262, longitude: -123.094 } },
    { anchor: { latitude: 49.263, longitude: -123.092 } },
    { anchor: { latitude: 49.262, longitude: -123.090 } },
    { anchor: { latitude: 49.260, longitude: -123.093 } }
  ]
};

describe('PlatformAdapter & zero-key Maps handoff', () => {
  it('compresses Google Maps intermediate stops to max 3 corners and builds Apple Maps walking link', () => {
    const links = buildMapHandoffLinks(fiveStopLoop);
    expect(links.appleMapsUrl).toContain('https://maps.apple.com/?');
    expect(links.appleMapsUrl).toContain('dirflg=w');
    expect(links.googleMapsUrl).toContain('https://www.google.com/maps/dir/?api=1');
    expect(links.googleMapsUrl).toContain('travelmode=walking');
    expect(links.googleMapsUrl.length).toBeLessThanOrEqual(2048);
    expect(links.totalIntermediateStops).toBe(4);
    expect(links.truncatedStops).toBe(1);
    expect(links.appleDestinationIsFarthest).toBe(true);
    const appleParsed = new URL(links.appleMapsUrl);
    expect(appleParsed.searchParams.get('saddr')).not.toBe(appleParsed.searchParams.get('daddr'));

    const parsed = new URL(links.googleMapsUrl);
    const waypoints = parsed.searchParams.get('waypoints').split('|');
    expect(waypoints).toHaveLength(3);
    expect(waypoints).not.toContain(parsed.searchParams.get('origin'));
  });

  it('updates theme-color dynamically to Pantone Daylight and Dusk hexes', () => {
    let content = '';
    const adapter = createWebPlatformAdapter({
      document: {
        querySelector: () => ({ setAttribute: (_, value) => { content = value; } })
      }
    });
    adapter.setSystemThemeColor('daylight');
    expect(content).toBe(THEME_COLORS.daylight);
    expect(content).toBe('#f3f4fa');
    adapter.setSystemThemeColor('dusk');
    expect(content).toBe(THEME_COLORS.dusk);
    expect(content).toBe('#0c101a');
  });

  it('tracks install dismissal cooldown and WAITING SW updates cleanly', async () => {
    const store = new Map();
    const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
    let nowMs = 1_000_000;
    const postMessage = vi.fn();
    const waiting = { postMessage };
    const adapter = createWebPlatformAdapter({
      storage,
      now: () => nowMs,
      navigator: {
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_4 like Mac OS X) AppleWebKit/605.1.15 Version/18.4 Mobile/15E148 Safari/604.1',
        maxTouchPoints: 5,
        serviceWorker: {
          controller: {},
          addEventListener: () => {},
          register: async () => ({ waiting, addEventListener: () => {}, update: async () => {} })
        }
      },
      window: { matchMedia: () => ({ matches: false }), addEventListener: () => {}, removeEventListener: () => {}, location: { reload: () => {} } },
      document: { addEventListener: () => {}, visibilityState: 'visible' }
    });

    expect(adapter.isIosSafari()).toBe(true);
    expect(adapter.installCoach.isDismissed()).toBe(false);
    adapter.installCoach.dismissForDays(14);
    expect(adapter.installCoach.isDismissed()).toBe(true);
    nowMs += 15 * 86_400_000;
    expect(adapter.installCoach.isDismissed()).toBe(false);

    const seen = [];
    adapter.swUpdates.onUpdateWaiting(worker => seen.push(worker));
    await adapter.swUpdates.register('/sw.js');
    expect(seen).toEqual([waiting]);
    expect(adapter.swUpdates.applyWaitingUpdate()).toBe(true);
    expect(postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
  });
});
