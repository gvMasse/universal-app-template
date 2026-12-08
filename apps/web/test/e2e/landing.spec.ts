import { expect, test } from '@playwright/test';

test('landing page presents the template and links to the app', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('one API');
  await page.getByRole('link', { name: 'Open the app' }).click();
  await expect(page).toHaveURL(/\/items$/);
});

test('the health check reports the database', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.status()).toBe(200);
  expect(response.headers()['cache-control']).toBe('no-store');
  expect(await response.json()).toEqual({ status: 'ok', database: 'ok' });
});

test('pages send security headers', async ({ request }) => {
  const response = await request.get('/');
  expect(response.headers()['x-frame-options']).toBe('DENY');
  expect(response.headers()['x-content-type-options']).toBe('nosniff');
  expect(response.headers()['x-powered-by']).toBeUndefined();
  expect(response.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
});

test('the API answers other origins, as the mobile and desktop apps need', async ({ request }) => {
  const response = await request.fetch('/api/trpc/meta.get', {
    method: 'OPTIONS',
    headers: { origin: 'http://localhost:5173', 'access-control-request-method': 'GET' }
  });
  expect(response.status()).toBe(204);
  expect(response.headers()['access-control-allow-headers']).toContain('authorization');
});
