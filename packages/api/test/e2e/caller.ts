import { eq } from 'drizzle-orm';
import { createDb, DEMO_ADMIN, DEMO_USER, schema } from '@app/db';
import { appRouter, createCallerFactory, type MailMessage, type MailSender } from '../../src';
import { createAdminSession } from '../../src/services/admin-session';
import { getTestDatabaseUrl } from './database';

const { db, sql } = createDb(getTestDatabaseUrl());
const factory = createCallerFactory(appRouter);

const messages: MailMessage[] = [];

/** Every e-mail the API sends during tests lands here instead of a real inbox. */
export const sentMail = {
  messages,
  sender: {
    send: async (message: MailMessage) => {
      sentMail.messages.push(message);
    }
  } satisfies MailSender,
  codeFor(email: string): string {
    const message = sentMail.messages.findLast(item => item.to === email);
    const code = message?.text.match(/\b\d{6}\b/)?.[0];
    if (!code) throw new Error(`no verification code sent to ${email}`);
    return code;
  }
};

const [seededAdmin] = await db
  .select({ id: schema.admin.id })
  .from(schema.admin)
  .where(eq(schema.admin.email, DEMO_ADMIN.email));
if (!seededAdmin) throw new Error('the seeded admin is missing');
const { token: seededAdminToken } = await createAdminSession(db, seededAdmin.id);

interface CallerOptions {
  token?: string;
  admin?: boolean;
  adminToken?: string;
  ip?: string;
}

export function caller(options: CallerOptions = {}) {
  return factory({
    db,
    sessionToken: options.token ?? null,
    adminToken: options.adminToken ?? (options.admin ? seededAdminToken : null),
    ip: options.ip ?? null,
    mail: sentMail.sender,
    client: 'test'
  });
}

export async function loginAsDemo() {
  const { token } = await caller().auth.login({
    email: DEMO_USER.email,
    password: DEMO_USER.password
  });
  return caller({ token });
}

export async function registerUser(prefix: string, locale: 'fr' | 'en' = 'en') {
  const email = `${prefix}-${crypto.randomUUID()}@example.com`;
  const { token, user } = await caller().auth.register({
    email,
    password: 'password1',
    name: 'Test User',
    locale
  });
  return { email, user, token, api: caller({ token }) };
}

export { db, sql };
