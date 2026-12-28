'use client';

import { useState } from 'react';
import { readApiError } from '@app/api/shared';
import { isValidTitle } from '../../check';
import { useItems } from '../../getter';
import { getErrorText } from '../../mapper';
import { useItemActions } from '../../setter';
import { s } from '../../style';
import ItemRow from '../item-row/component';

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
          <ItemRow
            key={item.id}
            item={item}
            disabled={remove.isPending}
            onRemove={id => remove.mutate({ id })}
          />
        ))}
      </ul>
    </section>
  );
}
