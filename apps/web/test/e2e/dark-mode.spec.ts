import { expect, test } from '@playwright/test';

const DARK_PAGE = 'rgb(17, 24, 39)';
const LIGHT_PAGE = 'rgb(255, 255, 255)';

test('the site follows the color scheme of the device', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const body = page.locator('body');
  await expect(body).toHaveCSS('background-color', DARK_PAGE);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('color', 'rgb(249, 250, 251)');

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(body).toHaveCSS('background-color', LIGHT_PAGE);
});

test('a chosen theme wins over the device and survives a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const body = page.locator('body');
  await expect(page.getByRole('button', { name: 'System' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );

  await page.getByRole('button', { name: 'Dark' }).click();
  await expect(body).toHaveCSS('background-color', DARK_PAGE);
  await page.goto('/items');
  await expect(body).toHaveCSS('background-color', DARK_PAGE);
  await page.goto('/admin/login');
  await expect(page.locator('main')).toHaveCSS('color-scheme', 'light');

  await page.goto('/');
  await page.getByRole('button', { name: 'System' }).click();
  await expect(body).toHaveCSS('background-color', LIGHT_PAGE);
});

test('the back office stays light on a dark device', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/admin/login');
  await expect(page.locator('main')).toHaveCSS('color-scheme', 'light');
  await expect(page.getByLabel('E-mail')).toHaveCSS('color', /^(?!rgb\(249, 250, 251\))/);
});
