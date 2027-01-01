import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { selectFirstSearchResult, waitForApp } from './helpers.js';

test('core map, search, intent chips, and Field Guide inspector have no serious Axe violations', async ({ page }) => {
  await waitForApp(page);
  await expect((await new AxeBuilder({ page }).analyze()).violations.filter(({ impact }) => ['critical', 'serious'].includes(impact))).toEqual([]);
  await selectFirstSearchResult(page);
  await expect((await new AxeBuilder({ page }).analyze()).violations.filter(({ impact }) => ['critical', 'serious'].includes(impact))).toEqual([]);
});

test('announces local intent chip changes through the polite status region', async ({ page }) => {
  await waitForApp(page);
  await page.getByRole('button', { name: 'Fruit-tree families' }).click();
  await expect(page.locator('[aria-live="polite"]')).toContainText('Filters applied.');
});

test('generated loop and reviewed trail views have no serious Axe violations', async ({ page }) => {
  await waitForApp(page);
  await page.getByRole('button', { name: '15 min walk' }).click();
  await expect(page.locator('.provenance-band.is-unreviewed')).toBeVisible();
  await expect((await new AxeBuilder({ page }).analyze()).violations.filter(({ impact }) => ['critical', 'serious'].includes(impact))).toEqual([]);
  await page.getByRole('button', { name: 'Back to nearby trees' }).click();
  await page.getByRole('button', { name: 'Explore 3 trails' }).click();
  await expect((await new AxeBuilder({ page }).analyze()).violations.filter(({ impact }) => ['critical', 'serious'].includes(impact))).toEqual([]);
  await page.getByRole('button', { name: /Maples in Kitsilano/ }).click();
  await expect((await new AxeBuilder({ page }).analyze()).violations.filter(({ impact }) => ['critical', 'serious'].includes(impact))).toEqual([]);
});
