import {
  bigint,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid
} from 'drizzle-orm/pg-core';

export type AuditDetails = Record<string, string | number | boolean | null>;

export const admin = pgTable('admin', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  /** Base32 TOTP secret once two-factor login is on; the pending one waits for a first code. */
  totpSecret: text('totp_secret'),
  totpPendingSecret: text('totp_pending_secret'),
  totpEnabledAt: timestamp('totp_enabled_at', { withTimezone: true }),
  totpLastStep: integer('totp_last_step')
});

export const adminRecoveryCode = pgTable(
  'admin_recovery_code',
  {
    adminId: uuid('admin_id')
      .notNull()
      .references(() => admin.id, { onDelete: 'cascade' }),
    codeHash: text('code_hash').notNull(),
    usedAt: timestamp('used_at', { withTimezone: true })
  },
  table => [primaryKey({ columns: [table.adminId, table.codeHash] })]
);

/** Password checked, code still to come: what the second login step is tied to. */
export const adminLoginChallenge = pgTable(
  'admin_login_challenge',
  {
    tokenHash: text('token_hash').primaryKey(),
    adminId: uuid('admin_id')
      .notNull()
      .references(() => admin.id, { onDelete: 'cascade' }),
    attempts: integer('attempts').notNull().default(0),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull()
  },
  table => [index().on(table.expiresAt)]
);

export const adminSession = pgTable(
  'admin_session',
  {
    tokenHash: text('token_hash').primaryKey(),
    adminId: uuid('admin_id')
      .notNull()
      .references(() => admin.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull()
  },
  table => [index().on(table.adminId)]
);

export const adminAudit = pgTable(
  'admin_audit',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
    adminId: uuid('admin_id').references(() => admin.id, { onDelete: 'set null' }),
    adminEmail: text('admin_email').notNull(),
    action: text('action').notNull(),
    target: text('target'),
    details: jsonb('details').$type<AuditDetails>().notNull().default({}),
    ip: text('ip')
  },
  table => [index().on(table.at), index().on(table.adminId, table.at)]
);

export const rateLimit = pgTable(
  'rate_limit',
  {
    key: text('key').notNull(),
    windowStart: timestamp('window_start', { withTimezone: true }).notNull(),
    count: integer('count').notNull().default(1)
  },
  table => [primaryKey({ columns: [table.key, table.windowStart] }), index().on(table.windowStart)]
);
