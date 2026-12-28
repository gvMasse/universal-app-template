import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { _electron, expect, test, type ElectronApplication } from '@playwright/test';
import { DEMO_ITEMS, DEMO_USER } from '@app/db';

let app: ElectronApplication;

test.beforeEach(async () => {
  app = await _electron.launch({
    args: [resolve(__dirname, '../../out/main/index.js')],
    env: { ...process.env, APP_USER_DATA_DIR: mkdtempSync(join(tmpdir(), 'app-desktop-')) }
  });
});

test.afterEach(async () => {
  await app.close();
});

test('signs in through the shared API, then adds and deletes an item', async () => {
  const window = await app.firstWindow();
  await window.getByLabel('E-mail').fill(DEMO_USER.email);
  await window.getByLabel('Password').fill(DEMO_USER.password);
  await window.getByRole('button', { name: 'Sign in' }).click();

  await expect(window.getByRole('heading', { name: `${DEMO_USER.name}’s items` })).toBeVisible();
  for (const title of DEMO_ITEMS) await expect(window.getByText(title)).toBeVisible();

  await window.getByLabel('New item').fill('Added on desktop');
  await window.getByRole('button', { name: 'Add' }).click();
  await expect(window.getByText('Added on desktop')).toBeVisible();
  await window.getByRole('button', { name: 'Delete Added on desktop' }).click();
  await expect(window.getByText('Added on desktop')).toHaveCount(0);

  await window.getByRole('button', { name: 'Sign out' }).click();
  await expect(window.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('explains a wrong password', async () => {
  const window = await app.firstWindow();
  await window.getByLabel('E-mail').fill(DEMO_USER.email);
  await window.getByLabel('Password').fill('wrong-password-1');
  await window.getByRole('button', { name: 'Sign in' }).click();
  await expect(window.getByRole('alert')).toHaveText('Wrong e-mail or password.');
});

test('follows the color scheme of the system', async () => {
  const window = await app.firstWindow();
  const body = window.locator('body');
  await window.emulateMedia({ colorScheme: 'dark' });
  await expect(body).toHaveCSS('background-color', 'rgb(17, 24, 39)');
  await window.emulateMedia({ colorScheme: 'light' });
  await expect(body).toHaveCSS('background-color', 'rgb(249, 250, 251)');
});
