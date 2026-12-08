import { expect, type Page } from '@playwright/test';
import { createDb, DEMO_ADMIN, hashPassword, schema } from '@app/db';

const FIRST_COMPILE_MS = 30_000;

function testDatabaseUrl() {
  const url = new URL(process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5434/app');
  url.pathname = '/app_test';
  return url.toString();
}

export async function loginAsAdmin(page: Page, email: string = DEMO_ADMIN.email) {
  await page.goto('/admin/login');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Password').fill(DEMO_ADMIN.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible({
    timeout: FIRST_COMPILE_MS
  });
}

/** A separate admin, so turning two-factor login on does not lock the seeded one. */
export async function createTestAdmin(email: string, password: string) {
  const { db, sql } = createDb(testDatabaseUrl());
  await db
    .insert(schema.admin)
    .values({ email, name: 'E2e admin', passwordHash: await hashPassword(password) });
  await sql.end();
}

/** Stands in for opening the e-mail: the e2e server writes the code to its log only. */
export async function markEmailVerified(email: string) {
  const { sql } = createDb(testDatabaseUrl());
  await sql`update "user" set email_verified_at = now() where email = ${email}`;
  await sql.end();
}
