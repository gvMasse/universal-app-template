import { pgEnum, timestamp } from 'drizzle-orm/pg-core';
import { LOCALES } from '../locale';

export const localeEnum = pgEnum('locale', LOCALES);

export const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
};
