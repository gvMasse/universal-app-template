import { expect, test } from '@playwright/test';
import { ADMIN_COOKIE } from '@app/api/constants';
import { loginAsAdmin } from './helpers';

test('the API docs list the routes and can call them', async ({ page }) => {
  await loginAsAdmin(page);
  await page.getByRole('link', { name: 'API', exact: true }).click();
  const docs = page.getByTestId('api-docs');
  await expect(docs.getByRole('heading', { name: 'App API' })).toBeVisible({ timeout: 30_000 });

  await docs.getByRole('heading', { name: 'admin', exact: true }).click();
  const users = docs.locator('.opblock', { hasText: '/api/trpc/admin.users' });
  await users.getByRole('button', { name: 'GET /api/trpc/admin.users Back office' }).click();
  await users.getByRole('button', { name: 'Try it out' }).click();
  await users.getByRole('textbox').fill(JSON.stringify({ json: { limit: 5 } }));
  await users.getByRole('button', { name: 'Execute' }).click();
  const status = users.locator('.live-responses-table .response-col_status').last();
  await expect(status).toHaveText('200');
});

test('the OpenAPI file needs a back-office session', async ({ request }) => {
  const cookie = `${ADMIN_COOKIE}=not-a-session`;
  const response = await request.get('/admin/api-docs/openapi.json', { headers: { cookie } });
  expect(response.status()).toBe(401);
});
