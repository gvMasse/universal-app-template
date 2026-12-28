import type { ItemView } from '@app/api/client';
import { formatItemDate } from '../../mapper';
import { s } from '../../style';

interface Props {
  item: ItemView;
  disabled: boolean;
  onRemove: (id: string) => void;
}

export default function ItemRow({ item, disabled, onRemove }: Props) {
  return (
    <li className={s.row}>
      <span className="text-ink">{item.title}</span>
      <span className="flex items-center gap-4">
        <span className={s.muted}>{formatItemDate(item.createdAt)}</span>
        <button
          type="button"
          aria-label={`Delete ${item.title}`}
          className={s.remove}
          disabled={disabled}
          onClick={() => onRemove(item.id)}
        >
          Delete
        </button>
      </span>
    </li>
  );
}
