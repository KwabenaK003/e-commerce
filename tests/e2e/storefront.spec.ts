import { test, expect } from '@playwright/test';

test('storefront home is reachable', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/./);
});
