'use client';

import { useState } from 'react';
import { readApiError } from '@app/api/shared';
import { isValidTitle } from '../../check';
import { useItems } from '../../getter';
import { formatItemDate, getErrorText } from '../../mapper';
import { useItemActions } from '../../setter';
import { s } from '../../style';

function AddForm() {
  const [title, setTitle] = useState('');
  const { create } = useItemActions();
  return (
    <form
      className="flex gap-3"
      onSubmit={event => {
        event.preventDefault();
        create.mutate({ id: crypto.randomUUID(), title }, { onSuccess: () => setTitle('') });
      }}
    >
      <input
        aria-label="New item"
        placeholder="Something to remember"
        className={s.input}
        value={title}
        onChange={event => setTitle(event.target.value)}
      />
      <button
        type="submit"
        className={s.primary}
        disabled={!isValidTitle(title) || create.isPending}
      >
        Add
      </button>
      {create.error && (
        <p role="alert" className={s.error}>
          {getErrorText(readApiError(create.error))}
        </p>
      )}
    </form>
  );
}

export default function ItemList() {
  const { data, error } = useItems();
  const { remove } = useItemActions();

  return (
    <section className={s.card}>
      <AddForm />
      {error && <p className={s.error}>{getErrorText(readApiError(error))}</p>}
      {data?.length === 0 && <p className={s.muted}>No items yet.</p>}
      <ul data-testid="item-list">
        {data?.map(item => (
          <li key={item.id} className={s.row}>
            <span className="text-ink">{item.title}</span>
            <span className="flex items-center gap-4">
              <span className={s.muted}>{formatItemDate(item.createdAt)}</span>
              <button
                type="button"
                aria-label={`Delete ${item.title}`}
                className={s.remove}
                disabled={remove.isPending}
                onClick={() => remove.mutate({ id: item.id })}
              >
                Delete
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
