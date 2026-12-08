import { ITEM_LIMIT } from '../../constants/app';

export function canAddItem(count: number, limit = ITEM_LIMIT): boolean {
  return count < limit;
}
