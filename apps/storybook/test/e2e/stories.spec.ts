import { expect, test, type Page } from '@playwright/test';

interface Entry {
  id: string;
  type: 'docs' | 'story';
}

const PRIMARY = 'rgb(37, 99, 235)';
const PRIMARY_DARK = 'rgb(96, 165, 250)';

const openStory = (page: Page, id: string, scheme = 'light') =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=scheme:${scheme}`);

test('every story renders', async ({ page, request }) => {
  const index: { entries: Record<string, Entry> } = await (await request.get('/index.json')).json();
  const stories = Object.values(index.entries).filter(({ type }) => type === 'story');
  expect(stories.length).toBeGreaterThan(0);

  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const { id } of stories) {
    await test.step(id, async () => {
      await openStory(page, id);
      await expect(page.locator('body')).toHaveClass(/sb-show-main/);
      await expect(page.locator('#storybook-root > :not(style)').first()).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
});

test('stories get the styles of their own app', async ({ page }) => {
  await openStory(page, 'web-sign-in-form--default');
  const signIn = page.getByRole('button', { name: 'Sign in' });
  await expect(signIn).toHaveCSS('background-color', PRIMARY);

  await openStory(page, 'mobile-button--primary');
  await expect(page.getByRole('button')).toHaveCSS('background-color', PRIMARY);

  await openStory(page, 'desktop-item-row--default');
  await expect(page.getByRole('button')).toHaveCSS('color', 'rgb(220, 38, 38)');
});

test('the scheme switch turns every app dark', async ({ page }) => {
  await openStory(page, 'web-sign-in-form--default', 'dark');
  const signIn = page.getByRole('button', { name: 'Sign in' });
  await expect(signIn).toHaveCSS('background-color', PRIMARY_DARK);

  await openStory(page, 'mobile-button--secondary', 'dark');
  await expect(page.getByRole('button')).toHaveCSS('background-color', 'rgb(31, 41, 55)');

  await openStory(page, 'desktop-item-row--default', 'dark');
  await expect(page.getByRole('button')).toHaveCSS('color', 'rgb(248, 113, 113)');
});
