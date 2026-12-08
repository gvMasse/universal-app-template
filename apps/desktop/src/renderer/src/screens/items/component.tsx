import { useState } from 'react';
import ItemRow from './child-component/item-row/component';
import { isValidTitle } from './check';
import { useItems, useMe } from './getter';
import { countLabel, getHeading } from './mapper';
import { signOut, useItemActions } from './setter';

function AddForm() {
  const [title, setTitle] = useState('');
  const { create } = useItemActions();
  return (
    <form
      className="add"
      onSubmit={event => {
        event.preventDefault();
        create.mutate({ id: crypto.randomUUID(), title }, { onSuccess: () => setTitle('') });
      }}
    >
      <input
        aria-label="New item"
        placeholder="Something to remember"
        value={title}
        onChange={event => setTitle(event.target.value)}
      />
      <button type="submit" disabled={!isValidTitle(title) || create.isPending}>
        Add
      </button>
    </form>
  );
}

export default function Items() {
  const { data: me } = useMe();
  const { data: items = [], error } = useItems();
  const { remove } = useItemActions();

  return (
    <section className="card">
      <div className="header">
        <h1>{getHeading(me?.name)}</h1>
        <button type="button" className="link" onClick={() => void signOut()}>
          Sign out
        </button>
      </div>
      <AddForm />
      {error && <p className="error">{error.message}</p>}
      <p className="muted">{countLabel(items)}</p>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {items.map(item => (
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
