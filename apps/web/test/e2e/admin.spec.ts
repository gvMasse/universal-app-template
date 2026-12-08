import { expect, test } from '@playwright/test';
import { DEMO_ADMIN, DEMO_USER } from '@app/db';
import { loginAsAdmin } from './helpers';

test('backoffice requires an admin account', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.getByLabel('E-mail').fill(DEMO_ADMIN.email);
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Wrong e-mail or password.')).toBeVisible();
  await expect(page.getByLabel('E-mail')).toHaveValue(DEMO_ADMIN.email);
});

test('admins see users with their item count', async ({ page }) => {
  await loginAsAdmin(page);
  const row = page.getByTestId('users').getByRole('row', { name: new RegExp(DEMO_USER.email) });
  await expect(row).toContainText('Yes');
});

test('sign-out revokes the session and both show in the journal', async ({ page, context }) => {
  await loginAsAdmin(page);
  const [cookie] = await context.cookies();
  expect(cookie?.sameSite).toBe('Strict');
  expect(cookie?.httpOnly).toBe(true);

  await page.getByRole('link', { name: 'Journal' }).click();
  const log = page.getByTestId('audit-log');
  await expect(log.getByRole('row', { name: /Sign-in/ }).first()).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  if (cookie) await context.addCookies([cookie]);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login$/);

  await loginAsAdmin(page);
  await page.getByRole('link', { name: 'Journal' }).click();
  await expect(log.getByRole('row', { name: /Sign-out/ }).first()).toBeVisible();
});

test('admin api ignores the cookie on cross-site requests', async ({ page, context }) => {
  await loginAsAdmin(page);
  const cookies = await context.cookies();
  const cookieHeader = cookies.map(({ name, value }) => `${name}=${value}`).join('; ');
  const input = encodeURIComponent(JSON.stringify({ json: { limit: 1 } }));
  const url = `/api/trpc/admin.audit?input=${input}`;

  const sameSite = await page.request.get(url, {
    headers: { cookie: cookieHeader, 'sec-fetch-site': 'same-origin' }
  });
  expect(sameSite.status()).toBe(200);
  const crossSite = await page.request.get(url, {
    headers: { cookie: cookieHeader, 'sec-fetch-site': 'cross-site' }
  });
  expect(crossSite.status()).toBe(401);
});
