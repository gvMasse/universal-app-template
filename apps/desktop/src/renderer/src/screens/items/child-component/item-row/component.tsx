import type { ItemView } from '@app/api/client';

interface Props {
  item: ItemView;
  disabled: boolean;
  onRemove: (id: string) => void;
}

export default function ItemRow({ item, disabled, onRemove }: Props) {
  return (
    <li className="row">
      <span>{item.title}</span>
      <button
        type="button"
        className="danger"
        aria-label={`Delete ${item.title}`}
        disabled={disabled}
        onClick={() => onRemove(item.id)}
      >
        Delete
      </button>
    </li>
  );
}
