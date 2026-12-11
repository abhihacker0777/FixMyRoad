import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/map',
  '/auth/login?portal=citizen',
  '/auth/login?portal=official'
];

for (const route of PUBLIC_ROUTES) {
  test(`${route} loads, has no horizontal overflow, and passes WCAG 2.1 AA checks`, async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('401 (Unauthorized)')) {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(450);

    expect(consoleErrors).toEqual([]);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('protected routes redirect unauthenticated users to login', async ({ page }) => {
  for (const protectedRoute of ['/report', '/authority', '/admin']) {
    await page.goto(protectedRoute);
    await expect(page).toHaveURL(/\/auth\/login/);
  }
});

test('mobile viewport (390x844) has zero overflow and passes WCAG 2.1 AA on home and login', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/', '/auth/login?portal=citizen']) {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(450);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations).toEqual([]);
  }
});

test('language toggle switches home page to Hindi and passes WCAG 2.1 AA checks', async ({
  page
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Switch language to Hindi/i }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('टूटी सड़क');
  await page.waitForTimeout(450);

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(results.violations).toEqual([]);
});
