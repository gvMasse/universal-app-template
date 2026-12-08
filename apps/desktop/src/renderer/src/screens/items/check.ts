import { itemTitle } from '@app/api/shared';

export function isValidTitle(value: string): boolean {
  return itemTitle.safeParse(value).success;
}
