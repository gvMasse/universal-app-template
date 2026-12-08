import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import { getStep, getTotpCode } from '@app/api';
import { createTestAdmin } from './helpers';

const PASSWORD = 'e2e-two-factor-password';

async function signIn(page: Page, email: string) {
  await page.goto('/admin/login');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

test('turning on two-factor login, then signing in with a recovery code', async ({ page }) => {
  const email = `totp-${randomUUID()}@example.com`;
  await createTestAdmin(email, PASSWORD);
  await signIn(page, email);
  await expect(page.getByText('Two-factor login is off')).toBeVisible({
    timeout: 30_000
  });

  await page.getByRole('link', { name: 'Security' }).click();
  await page.getByRole('button', { name: 'Set up two-factor login' }).click();
  const secret = (await page.getByTestId('totp-secret').innerText()).replace(/\s/g, '');
  await page.getByLabel('Code shown by the app').fill('000000');
  await page.getByRole('button', { name: 'Turn on' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Wrong code');
  await page.getByLabel('Code shown by the app').fill(getTotpCode(secret, getStep(new Date())));
  await page.getByRole('button', { name: 'Turn on' }).click();
  await expect(page.getByRole('main').getByRole('status')).toHaveText('Two-factor login is on.');
  const codes = page.getByTestId('recovery-codes').getByRole('listitem');
  await expect(codes).toHaveCount(10);
  const recovery = await codes.first().innerText();
  await page.getByRole('button', { name: 'I wrote them down' }).click();
  await expect(page.getByTestId('totp-status')).toContainText('Recovery codes left: 10');

  await page.getByRole('button', { name: 'Sign out' }).click();
  await signIn(page, email);
  await expect(page.getByLabel('Code')).toBeVisible();
  await page.getByLabel('Code').fill('111111');
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toHaveText('Wrong code.');
  await page.getByLabel('Code').fill(recovery);
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible();
  await expect(page.getByText('Two-factor login is off')).toHaveCount(0);

  await page.getByRole('link', { name: 'Security' }).click();
  await expect(page.getByTestId('totp-status')).toContainText('Recovery codes left: 9');
  await page.getByLabel('Code to turn off').fill(getTotpCode(secret, getStep(new Date()) + 1));
  await page.getByRole('button', { name: 'Turn off' }).click();
  await expect(page.getByRole('button', { name: 'Set up two-factor login' })).toBeVisible();
});
