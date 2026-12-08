import { describe, expect, it } from 'vitest';
import { DEMO_ITEMS } from '@app/db';
import { caller, loginAsDemo, registerUser } from './caller';

describe('items', () => {
  it('lists the seeded items, newest first', async () => {
    const items = await (await loginAsDemo()).item.list();
    expect(items.map(item => item.title)).toEqual([...DEMO_ITEMS].reverse());
  });

  it('creates, lists and removes an item', async () => {
    const { api } = await registerUser('items');
    const id = crypto.randomUUID();
    const created = await api.item.create({ id, title: '  Buy milk  ' });
    expect(created).toMatchObject({ id, title: 'Buy milk' });
    expect((await api.item.list()).map(item => item.id)).toEqual([id]);

    await api.item.remove({ id });
    expect(await api.item.list()).toEqual([]);
  });

  it('replays a create with the same id without a duplicate', async () => {
    const { api } = await registerUser('replay');
    const id = crypto.randomUUID();
    await api.item.create({ id, title: 'Once' });
    await api.item.create({ id, title: 'Once' });
    expect(await api.item.list()).toHaveLength(1);
  });

  it('keeps each user to their own items', async () => {
    const owner = await registerUser('owner');
    const other = await registerUser('other');
    const id = crypto.randomUUID();
    await owner.api.item.create({ id, title: 'Mine' });

    expect(await other.api.item.list()).toEqual([]);
    await expect(other.api.item.create({ id, title: 'Steal' })).rejects.toMatchObject({
      code: 'CONFLICT'
    });
    await other.api.item.remove({ id });
    expect(await owner.api.item.list()).toHaveLength(1);
  });

  it('refuses a blank title and anonymous calls', async () => {
    const { api } = await registerUser('blank');
    await expect(api.item.create({ id: crypto.randomUUID(), title: '   ' })).rejects.toMatchObject({
      code: 'BAD_REQUEST'
    });
    await expect(caller().item.list()).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
  });
});

describe('backoffice', () => {
  it('lists users with their item count, for admins only', async () => {
    const { email, api } = await registerUser('counted');
    await api.item.create({ id: crypto.randomUUID(), title: 'One' });
    const users = await caller({ admin: true }).admin.users({ limit: 500 });
    expect(users.find(user => user.email === email)?.items).toBe(1);
    await expect(caller().admin.users({ limit: 1 })).rejects.toMatchObject({
      code: 'UNAUTHORIZED'
    });
  });
});
