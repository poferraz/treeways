import { normalizeStopAnchor } from '../domain/walk-anchor.js';

export const THEME_COLORS = Object.freeze({
  daylight: '#f3f4fa',
  dusk: '#0c101a'
});

const GOOGLE_MAX_URL_LENGTH = 2048;
const GOOGLE_MAX_INTERMEDIATE_STOPS = 3;
const DISMISS_KEY = 'treeways:a2hs-dismissed-until';
const MILESTONE_KEY = 'treeways:a2hs-value-count';

function formatCoord(anchor) {
  return `${Number(anchor.latitude).toFixed(6)},${Number(anchor.longitude).toFixed(6)}`;
}

/**
 * Compresses intermediate stops evenly (25%, 50%, 75%) so mobile Google Maps URLs
 * never exceed the 3-waypoint cap or 2,048-char length limit ($0 API cost).
 * @param {Array<Record<string, any>>} stops
 * @param {number} [maxIntermediate]
 */
function compressIntermediateStops(stops, maxIntermediate = GOOGLE_MAX_INTERMEDIATE_STOPS) {
  if (stops.length <= maxIntermediate) return { kept: stops, truncatedStops: 0 };
  if (maxIntermediate <= 1) return { kept: stops.slice(0, maxIntermediate), truncatedStops: stops.length - maxIntermediate };
  const kept = [];
  const used = new Set();
  for (let i = 0; i < maxIntermediate; i += 1) {
    const idx = Math.round((i * (stops.length - 1)) / (maxIntermediate - 1));
    if (!used.has(idx)) {
      used.add(idx);
      kept.push(stops[idx]);
    }
  }
  return { kept, truncatedStops: stops.length - kept.length };
}

function farthestAnchorFrom(start, anchors) {
  let best = anchors[anchors.length - 1];
  let bestDist = -1;
  for (const anchor of anchors) {
    const dx = anchor.longitude - start.longitude;
    const dy = anchor.latitude - start.latitude;
    const d2 = dx * dx + dy * dy;
    if (d2 > bestDist) {
      bestDist = d2;
      best = anchor;
    }
  }
  return best;
}

/**
 * Builds zero-key Apple Maps and Google Maps walking handoff URLs for a WalkPlan.
 * @param {Record<string, any>} walkPlan
 * @param {{ latitude: number, longitude: number } | null} [origin]
 */
export function buildMapHandoffLinks(walkPlan, origin = null) {
  const rawStops = Array.isArray(walkPlan?.stops) ? walkPlan.stops : [];
  if (!rawStops.length) {
    return { appleMapsUrl: null, googleMapsUrl: null, truncatedStops: 0, totalIntermediateStops: 0, appleDestinationIsFarthest: false };
  }
  const anchors = rawStops.map(normalizeStopAnchor);
  const start = origin ? normalizeStopAnchor(origin) : anchors[0];
  const isLoop = walkPlan?.shape === 'loop' && anchors.length >= 2;
  const destination = isLoop ? start : anchors[anchors.length - 1];
  const intermediateCandidates = isLoop ? anchors.slice(origin ? 0 : 1) : anchors.slice(origin ? 0 : 1, -1);

  const { kept, truncatedStops } = compressIntermediateStops(intermediateCandidates, GOOGLE_MAX_INTERMEDIATE_STOPS);
  let googleStops = [...kept];
  let googleMapsUrl = buildGoogleUrl(start, destination, googleStops);
  let finalTruncated = truncatedStops;

  while (googleMapsUrl.length > GOOGLE_MAX_URL_LENGTH && googleStops.length > 0) {
    googleStops = googleStops.slice(0, -1);
    finalTruncated = intermediateCandidates.length - googleStops.length;
    googleMapsUrl = buildGoogleUrl(start, destination, googleStops);
  }

  const appleDestination = isLoop ? farthestAnchorFrom(start, anchors) : destination;
  const appleParams = new URLSearchParams({
    saddr: formatCoord(start),
    daddr: formatCoord(appleDestination),
    dirflg: 'w'
  });

  return {
    appleMapsUrl: `https://maps.apple.com/?${appleParams.toString()}`,
    googleMapsUrl,
    truncatedStops: finalTruncated,
    totalIntermediateStops: intermediateCandidates.length,
    appleDestinationIsFarthest: isLoop
  };
}

function buildGoogleUrl(origin, destination, waypoints) {
  const params = new URLSearchParams({
    api: '1',
    origin: formatCoord(origin),
    destination: formatCoord(destination),
    travelmode: 'walking'
  });
  if (waypoints.length > 0) {
    params.set('waypoints', waypoints.map(formatCoord).join('|'));
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/**
 * Thin port interface isolating all browser/PWA APIs from src/core/ and src/domain/.
 * Zero Capacitor imports in the web bundle; native shells swap createCapacitorAdapter().
 * @param {Record<string, any>} [env]
 */
export function createWebPlatformAdapter(env = {}) {
  const win = env.window ?? (typeof window !== 'undefined' ? window : undefined);
  const nav = env.navigator ?? (typeof navigator !== 'undefined' ? navigator : undefined);
  const doc = env.document ?? (typeof document !== 'undefined' ? document : undefined);
  const storage = env.storage ?? (() => {
    try { return typeof localStorage !== 'undefined' ? localStorage : null; }
    catch { return null; }
  })();
  const now = env.now ?? (() => Date.now());

  const getPref = (key, fallback = null) => {
    try {
      const value = storage?.getItem(key);
      return value == null ? fallback : value;
    } catch {
      return fallback;
    }
  };

  const setPref = (key, value) => {
    try {
      storage?.setItem(key, String(value));
      return true;
    } catch {
      return false;
    }
  };

  const getDisplayMode = () => {
    if (nav?.standalone === true) return 'standalone';
    if (win?.matchMedia?.('(display-mode: standalone)')?.matches) return 'standalone';
    return 'browser';
  };

  const isIosSafari = () => {
    if (getDisplayMode() === 'standalone') return false;
    const ua = String(nav?.userAgent ?? '');
    const isIos = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && Number(nav?.maxTouchPoints) > 1);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
    return isIos && isSafari;
  };

  const setSystemThemeColor = (mode = 'daylight') => {
    const color = THEME_COLORS[mode] ?? THEME_COLORS.daylight;
    const meta = doc?.querySelector?.('meta[name="theme-color"]');
    if (meta?.setAttribute) meta.setAttribute('content', color);
    return color;
  };

  const getLocation = (options = { enableHighAccuracy: false, timeout: 10_000 }) =>
    new Promise((resolve, reject) => {
      const geo = nav?.geolocation;
      if (!geo) {
        reject(new Error('Location is unavailable'));
        return;
      }
      geo.getCurrentPosition(
        ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy }),
        reject,
        options
      );
    });

  const watchConnectivity = cb => {
    const update = () => cb(Boolean(nav?.onLine ?? true));
    win?.addEventListener?.('online', update);
    win?.addEventListener?.('offline', update);
    return {
      isOnline: () => Boolean(nav?.onLine ?? true),
      dispose: () => {
        win?.removeEventListener?.('online', update);
        win?.removeEventListener?.('offline', update);
      }
    };
  };

  const estimateStorage = async () => {
    try { return (await nav?.storage?.estimate?.()) ?? null; }
    catch { return null; }
  };

  const requestPersistentStorage = async () => {
    try { return Boolean(await nav?.storage?.persist?.()); }
    catch { return false; }
  };

  // --- Install coach (post-value eviction-shield A2HS) ---
  let deferredPrompt = null;
  let promptListeners = new Set();

  const isDismissed = () => {
    const until = Number(getPref(DISMISS_KEY, '0'));
    return Number.isFinite(until) && until > now();
  };

  const dismissForDays = (days = 14) => {
    setPref(DISMISS_KEY, now() + Math.max(1, Number(days)) * 86_400_000);
  };

  const recordValueMilestone = () => {
    const next = Number(getPref(MILESTONE_KEY, '0')) + 1;
    setPref(MILESTONE_KEY, next);
    return next;
  };

  const initInstallCoach = onChange => {
    if (onChange) promptListeners.add(onChange);
    const handleBeforeInstall = event => {
      event.preventDefault?.();
      deferredPrompt = event;
      for (const listener of promptListeners) listener({ canPrompt: true });
    };
    const handleInstalled = () => {
      deferredPrompt = null;
      void requestPersistentStorage();
      for (const listener of promptListeners) listener({ canPrompt: false, installed: true });
    };
    win?.addEventListener?.('beforeinstallprompt', handleBeforeInstall);
    win?.addEventListener?.('appinstalled', handleInstalled);
    return () => {
      if (onChange) promptListeners.delete(onChange);
      win?.removeEventListener?.('beforeinstallprompt', handleBeforeInstall);
      win?.removeEventListener?.('appinstalled', handleInstalled);
    };
  };

  const promptInstall = async () => {
    if (!deferredPrompt) return { outcome: 'unavailable' };
    const event = deferredPrompt;
    deferredPrompt = null;
    await event.prompt?.();
    const choice = (await event.userChoice) ?? { outcome: 'dismissed' };
    if (choice.outcome === 'accepted') void requestPersistentStorage();
    return choice;
  };

  // --- Service Worker WAITING update handoff ---
  let waitingWorker = null;
  let updateListeners = new Set();
  let reloadingForUpdate = false;
  let swListenersBound = false;

  const notifyWaiting = worker => {
    waitingWorker = worker;
    for (const listener of updateListeners) listener(worker);
  };

  const registerSw = async (scriptUrl = '/sw.js') => {
    const sw = nav?.serviceWorker;
    if (!sw?.register) return null;
    if (!swListenersBound) {
      sw.addEventListener?.('controllerchange', () => {
        if (reloadingForUpdate) win?.location?.reload?.();
      });
      swListenersBound = true;
    }
    const registration = await sw.register(scriptUrl);
    if (registration?.waiting) notifyWaiting(registration.waiting);
    registration?.addEventListener?.('updatefound', () => {
      const installing = registration.installing;
      if (!installing) return;
      installing.addEventListener?.('statechange', () => {
        if (installing.state === 'installed' && sw.controller) {
          notifyWaiting(installing);
        }
      });
    });
    const onVisible = () => {
      if (doc?.visibilityState === 'visible') void registration?.update?.();
    };
    doc?.removeEventListener?.('visibilitychange', onVisible);
    doc?.addEventListener?.('visibilitychange', onVisible);
    return registration;
  };

  const onUpdateWaiting = cb => {
    updateListeners.add(cb);
    if (waitingWorker) cb(waitingWorker);
    return () => updateListeners.delete(cb);
  };

  const applyWaitingUpdate = () => {
    if (!waitingWorker) return false;
    reloadingForUpdate = true;
    waitingWorker.postMessage?.({ type: 'SKIP_WAITING' });
    return true;
  };

  return {
    getDisplayMode,
    isIosSafari,
    getLocation,
    watchConnectivity,
    getPref,
    setPref,
    estimateStorage,
    requestPersistentStorage,
    setSystemThemeColor,
    triggerHaptic: () => {},
    canShare: () => Boolean(nav?.share),
    sharePayload: async payload => {
      if (!nav?.share) return false;
      await nav.share(payload);
      return true;
    },
    installCoach: {
      init: initInstallCoach,
      canPrompt: () => Boolean(deferredPrompt),
      promptInstall,
      isDismissed,
      dismissForDays,
      recordValueMilestone
    },
    swUpdates: {
      register: registerSw,
      onUpdateWaiting,
      applyWaitingUpdate
    },
    buildMapHandoffLinks
  };
}
