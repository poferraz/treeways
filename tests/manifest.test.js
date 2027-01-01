import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(
  readFileSync(resolve(root, 'public/manifest.webmanifest'), 'utf8'),
);

describe('web app manifest', () => {
  it('is branded Treeways with standalone identity, shortcuts, and Pantone theme color', () => {
    expect(manifest.id).toBe('/');
    expect(manifest.scope).toBe('/');
    expect(manifest.name).toBe('Treeways');
    expect(manifest.short_name).toBe('Treeways');
    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBe('#f3f4fa');
    expect(manifest.background_color).toBe('#f3f4fa');
    expect(manifest.categories).toEqual(expect.arrayContaining(['navigation', 'travel', 'education']));
    expect(manifest.shortcuts.length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(manifest)).not.toMatch(/urban canopy/i);
  });
});

describe('manifest icons and screenshots', () => {
  it('splits any and maskable icons and keeps every asset present on disk', () => {
    const sizes = manifest.icons.map((i) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');

    const maskable = manifest.icons.find((i) => i.sizes === '512x512');
    expect(maskable.type).toBe('image/png');
    expect(maskable.purpose).toBe('maskable');

    for (const icon of manifest.icons) {
      expect(icon.purpose).not.toBe('any maskable');
      const path = resolve(root, 'public', icon.src.replace(/^\//, ''));
      expect(existsSync(path)).toBe(true);
    }

    expect(manifest.screenshots.map(s => s.form_factor)).toEqual(expect.arrayContaining(['narrow', 'wide']));
    for (const shot of manifest.screenshots) {
      const path = resolve(root, 'public', shot.src.replace(/^\//, ''));
      expect(existsSync(path)).toBe(true);
    }
  });
});
