import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const swSource = readFileSync(resolve(root, 'public/sw.js'), 'utf8');
const vercelConfig = JSON.parse(readFileSync(resolve(root, 'vercel.json'), 'utf8'));
const indexHtml = readFileSync(resolve(root, 'index.html'), 'utf8');

describe('PWA lifecycle & headers', () => {
  it('allows self geolocation and disables stale caching of sw.js in vercel.json', () => {
    const globalRule = vercelConfig.headers.find(rule => rule.source === '/(.*)');
    const permissions = globalRule.headers.find(h => h.key === 'Permissions-Policy').value;
    expect(permissions).toContain('geolocation=(self)');
    expect(permissions).not.toContain('geolocation=()');

    const swRule = vercelConfig.headers.find(rule => rule.source === '/sw.js');
    expect(swRule.headers.find(h => h.key === 'Cache-Control').value).toContain('no-cache');
  });

  it('declares viewport-fit=cover, Pantone theme-color, and iOS standalone tags in index.html', () => {
    expect(indexHtml).toContain('viewport-fit=cover');
    expect(indexHtml).toContain('content="#f3f4fa"');
    expect(indexHtml).toContain('apple-mobile-web-app-capable');
    expect(indexHtml).toContain('mobile-web-app-capable');
  });

  it('removes silent skipWaiting and guards cache.put with response.ok in public/sw.js', () => {
    expect(swSource).toContain("event.data?.type === 'SKIP_WAITING'");
    const installBlock = swSource.match(/addEventListener\('install'[\s\S]*?\n\}\);/)?.[0] ?? '';
    expect(installBlock).not.toBe('');
    expect(installBlock).not.toContain('skipWaiting');
    expect(swSource).toContain("'/cities/registry.json'");
    expect(swSource).toContain('if (response.ok)');
    expect(swSource).toContain('ignoreSearch: true');
    expect(swSource).toContain('isUnversionedCityJson');
  });
});
