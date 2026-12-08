import type { schema } from '@app/db';

type ItemRow = typeof schema.item.$inferSelect;

export interface ItemView {
  id: string;
  title: string;
  createdAt: Date;
}

export function mapItem({ id, title, createdAt }: ItemRow): ItemView {
  return { id, title, createdAt };
}
