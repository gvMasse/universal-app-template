import { index, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { user } from './account';
import { timestamps } from './common';

/** The example feature: a list of short notes, one list per signed-in user. */
export const item = pgTable(
  'item',
  {
    id: uuid('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    ...timestamps
  },
  table => [index().on(table.userId, table.createdAt)]
);
