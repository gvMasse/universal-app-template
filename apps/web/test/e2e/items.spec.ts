import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { DEMO_ITEMS, DEMO_USER } from '@app/db';
import { markEmailVerified } from './helpers';

test('the demo user signs in and sees the seeded items', async ({ page }) => {
  await page.goto('/items');
  await page.getByLabel('E-mail').fill(DEMO_USER.email);
  await page.getByLabel('Password').fill(DEMO_USER.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  const list = page.getByTestId('item-list');
  for (const title of DEMO_ITEMS) await expect(list.getByText(title)).toBeVisible();
});

test('a wrong password is explained', async ({ page }) => {
  await page.goto('/items');
  await page.getByLabel('E-mail').fill(DEMO_USER.email);
  await page.getByLabel('Password').fill('wrong-password-1');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toHaveText('Wrong e-mail or password.');
});

test('a new user registers, adds and deletes an item, and keeps the session', async ({ page }) => {
  const email = `web-${randomUUID()}@example.com`;
  await page.goto('/items');
  await page.getByRole('button', { name: 'Create an account' }).click();
  await page.getByLabel('Name').fill('Web User');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Password').fill('password1');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Confirm your e-mail')).toBeVisible();
  await expect(page.getByText('No items yet.')).toBeVisible();

  await page.getByLabel('New item').fill('Water the plants');
  await page.getByRole('button', { name: 'Add' }).click();
  const list = page.getByTestId('item-list');
  await expect(list.getByText('Water the plants')).toBeVisible();
  await expect(page.getByLabel('New item')).toHaveValue('');

  await markEmailVerified(email);
  await page.reload();
  await expect(list.getByText('Water the plants')).toBeVisible();
  await expect(page.getByText('Confirm your e-mail')).toHaveCount(0);

  await page.getByRole('button', { name: 'Delete Water the plants' }).click();
  await expect(page.getByText('No items yet.')).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('a wrong verification code is explained', async ({ page }) => {
  await page.goto('/items');
  await page.getByRole('button', { name: 'Create an account' }).click();
  await page.getByLabel('Name').fill('Code User');
  await page.getByLabel('E-mail').fill(`code-${randomUUID()}@example.com`);
  await page.getByLabel('Password').fill('password1');
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByLabel('Verification code').fill('000000');
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText(/Wrong code|expired/);
});
