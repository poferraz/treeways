const SW_VERSION = '{{SW_VERSION}}';
const SHELL_CACHE = `urban-canopy-shell-v2-${SW_VERSION}`;
const DATA_CACHE = 'urban-canopy-data-v2';
const SHELL = ['{{SHELL_ASSETS}}'];

const DATA = [
  '/cities/registry.json',
  '/cities/vancouver/manifest.json',
  '/cities/vancouver/vancouver.highlights.v2.1.0.json'
];

const UNVERSIONED_DATA = new Set([
  '/cities/registry.json',
  '/cities/vancouver/manifest.json'
]);

self.addEventListener('install', event => {
  event.waitUntil(
    Promise.all([
      // Stable bundle URLs may still have the previous release in the HTTP cache.
      caches.open(SHELL_CACHE).then(cache =>
        cache.addAll(SHELL.map(url => new Request(url, { cache: 'reload' })))
      ),
      caches.open(DATA_CACHE).then(cache =>
        cache.addAll(DATA.map(url => new Request(url, { cache: UNVERSIONED_DATA.has(url) ? 'no-cache' : 'default' })))
      )
    ])
  );
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key !== SHELL_CACHE && key !== DATA_CACHE) {
            return caches.delete(key);
          }
          return undefined;
        })
      )
    ).then(() => clients.claim())
  );
});

function isUnversionedCityJson(pathname) {
  return UNVERSIONED_DATA.has(pathname) || /^\/cities\/[^/]+\/manifest\.json$/.test(pathname);
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // External map tiles, styles, fonts, etc. must pass through untouched.
  if (url.origin !== location.origin) {
    return;
  }

  // HTML navigations: network-first, falling back cleanly for offline deep links.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(SHELL_CACHE).then(cache => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(async () =>
          (await caches.match(event.request)) ??
          (await caches.match('/', { ignoreSearch: true })) ??
          (await caches.match('/index.html'))
        )
    );
    return;
  }

  // City data: network-first for unversioned registry/manifests, cache-first for versioned packs.
  if (url.pathname.startsWith('/cities/')) {
    if (isUnversionedCityJson(url.pathname)) {
      event.respondWith(
        caches.open(DATA_CACHE).then(cache =>
          fetch(event.request)
            .then(response => {
              if (response.ok) {
                cache.put(event.request, response.clone());
              }
              return response;
            })
            .catch(() => cache.match(event.request))
        )
      );
      return;
    }

    event.respondWith(
      caches.open(DATA_CACHE).then(cache =>
        cache.match(event.request).then(hit =>
          hit ?? fetch(event.request).then(response => {
            if (response.ok) {
              cache.put(event.request, response.clone());
            }
            return response;
          })
        )
      )
    );
    return;
  }

  // Precached public build files were stored by URL. Module requests can add
  // an Origin header that would otherwise miss that entry under Vary: Origin.
  const cacheKey = SHELL.includes(url.pathname) ? url.href : event.request;
  event.respondWith(
    caches.open(SHELL_CACHE).then(cache =>
      cache.match(cacheKey).then(hit =>
        hit ?? fetch(event.request).then(response => {
          if (response.ok && !url.pathname.startsWith('/screenshots/')) {
            cache.put(cacheKey, response.clone());
          }
          return response;
        })
      )
    )
  );
});
