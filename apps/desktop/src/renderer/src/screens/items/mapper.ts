import type { ItemView } from '@app/api/client';

export function getHeading(name: string | undefined): string {
  return name ? `${name}’s items` : 'Your items';
}

export function countLabel(items: readonly ItemView[]): string {
  return items.length === 1 ? '1 item' : `${items.length} items`;
}
