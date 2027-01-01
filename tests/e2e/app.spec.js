import { expect, test } from '@playwright/test';
import { selectFirstSearchResult, selectFirstSearchResultByKeyboard, waitForApp } from './helpers.js';

test('loads the highlights pack and lets visitors search and inspect a tree', async ({ page }) => {
  await waitForApp(page);
  await expect(page.getByRole('heading', { name: 'Tree highlights near map centre' })).toBeVisible();
  await selectFirstSearchResult(page);
  await expect(page.getByRole('button', { name: '15-min loop here' })).toBeVisible();
  await expect(page.locator('.bottom-sheet')).toHaveAttribute('data-state', 'full');
});

test('keeps phone navigation compact and makes map and details explicit', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await waitForApp(page);
  const toolbar = page.locator('.toolbar');
  await expect(toolbar).toBeVisible();
  expect((await toolbar.boundingBox()).height).toBeLessThanOrEqual(52);
  await expect(page.getByRole('combobox', { name: 'Search trees' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'More options' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Find trees near my location' })).toBeVisible();

  const sheet = page.locator('.bottom-sheet');
  await page.locator('.maplibregl-canvas').click({ position: { x: 380, y: 120 } });
  await expect(sheet).toHaveAttribute('data-state', 'map');
  await page.getByRole('button', { name: 'Show tree information' }).click();
  await expect(sheet).toHaveAttribute('data-state', 'peek');
  await page.getByRole('button', { name: 'Show more tree information' }).click();
  await expect(sheet).toHaveAttribute('data-state', 'full');
  await page.getByRole('button', { name: 'Show full map' }).click();
  await expect(sheet).toHaveAttribute('data-state', 'map');
});

test('filters locally on highlights without downloading the full inventory', async ({ page }) => {
  await waitForApp(page);
  const inventorySwitch = page.getByRole('switch', { name: 'All public trees' });
  await expect(inventorySwitch).toHaveAttribute('aria-checked', 'false');
  await expect(inventorySwitch).toContainText('6,509 highlights shown');

  await page.getByRole('button', { name: 'Fruit-tree families' }).click();
  await expect(page.locator('[aria-live="polite"]')).toContainText(/Filters applied/);
  await expect(inventorySwitch).toHaveAttribute('aria-checked', 'false');
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.locator('[aria-live="polite"]')).toContainText(/Filters cleared/);
});

test('generates a 2-tap unreviewed walking loop with handoff disclosure', async ({ page }) => {
  await waitForApp(page);
  await page.getByRole('button', { name: '15 min walk' }).click();
  await expect(page.locator('.provenance-band.is-unreviewed')).toContainText('Not human reviewed');
  await expect(page.getByRole('button', { name: 'Flip loop' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Apple Maps' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Google Maps/ })).toHaveAttribute('href', /google\.com\/maps\/dir/);
});

test('exposes the three human-reviewed trails with clickable stops', async ({ page }) => {
  await waitForApp(page);
  await page.getByRole('button', { name: 'Explore 3 trails' }).click();
  await expect(page.getByRole('heading', { name: 'Reviewed neighbourhood walks' })).toBeVisible();
  await expect(page.locator('.trail-card')).toHaveCount(3);
  await page.getByRole('button', { name: /Cherry blossoms in Mount Pleasant/ }).click();
  await expect(page.getByRole('heading', { name: 'Cherry blossoms in Mount Pleasant' })).toBeVisible();
  await expect(page.getByText('6.1 km', { exact: true })).toBeVisible();
  await expect(page.locator('.trail-stop-list button').first()).toBeVisible();
});

test('loads the complete public inventory only when requested', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await waitForApp(page);
  const inventorySwitch = page.getByRole('switch', { name: 'All public trees' });
  await inventorySwitch.click();
  await expect(inventorySwitch).toHaveAttribute('aria-checked', 'true', { timeout: 20_000 });
  await expect(inventorySwitch).toContainText('185,307 records shown');
  await inventorySwitch.click();
  await expect(inventorySwitch).toHaveAttribute('aria-checked', 'false');
  await expect(inventorySwitch).toContainText('6,509 highlights shown');
});

test('supports keyboard search selection and closes with escape', async ({ page }) => {
  await waitForApp(page);
  const search = page.getByRole('combobox', { name: 'Search trees' });
  await search.fill('apple');
  await expect(page.getByRole('option').first()).toBeVisible();
  await search.press('ArrowDown');
  await search.press('Enter');
  await expect(page.locator('.inspector-content h1')).toBeVisible();
  await search.press('Escape');
  await expect(search).toHaveAttribute('aria-expanded', 'false');
});

test('adds trees to a custom walk and keeps external walking handoff', async ({ page }) => {
  await waitForApp(page);
  await selectFirstSearchResultByKeyboard(page, 'apple');
  await page.getByRole('button', { name: /Add .* to walk/i }).click();
  await expect(page.getByRole('button', { name: /Walk · 1 stop/ })).toBeVisible();
  await selectFirstSearchResultByKeyboard(page, 'cherry');
  await page.getByRole('button', { name: /Add .* to walk/i }).click();
  await expect(page.getByRole('button', { name: /Walk · 2 stops/ })).toBeVisible();
  await expect(page.locator('.walk-stop-list > li')).toHaveCount(2);
  await expect(page.getByRole('link', { name: /Google Maps/ })).toHaveAttribute('href', /travelmode=walking/);
});
