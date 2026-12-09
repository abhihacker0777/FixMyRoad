import { expect, test } from '@playwright/test';

test('home page exposes the civic reporting path and hero priority hint', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /report a road problem/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /report a road issue/i })).toHaveAttribute(
    'href',
    '/report'
  );
  await expect(page.getByAltText(/report road damage/i)).toHaveAttribute('fetchpriority', 'high');
});

test('report form validates required complaint details', async ({ page }) => {
  await page.goto('/report');
  await page.getByRole('button', { name: /submit complaint/i }).click();
  await expect(page.getByText(/enter a clear street or landmark address/i)).toBeVisible();
});

test('offline fallback page and PWA manifest are reachable', async ({ page, request }) => {
  const manifestRes = await request.get('/manifest.webmanifest');
  expect(manifestRes.status()).toBe(200);
  const manifest = await manifestRes.json();
  expect(manifest.icons.length).toBeGreaterThanOrEqual(2);

  await page.goto('/offline');
  await expect(page.getByRole('heading', { name: /you are offline/i })).toBeVisible();
});
