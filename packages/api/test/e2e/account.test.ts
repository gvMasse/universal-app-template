import { describe, expect, it } from 'vitest';
import { DEMO_ITEMS, DEMO_USER } from '@app/db';
import { caller, loginAsDemo, registerUser } from './caller';

describe('auth', () => {
  it('logs the demo user in and returns a profile without the hash', async () => {
    const me = await (await loginAsDemo()).auth.me();
    expect(me.email).toBe(DEMO_USER.email);
    expect(me).not.toHaveProperty('passwordHash');
  });

  it('rejects a wrong password', async () => {
    await expect(
      caller().auth.login({ email: DEMO_USER.email, password: 'nope' })
    ).rejects.toMatchObject({ code: 'UNAUTHORIZED', message: 'invalid-credentials' });
  });

  it('registers a new user once, with a normalised e-mail', async () => {
    const input = {
      email: ' New.User@Example.com ',
      password: 'password1',
      name: 'Sam Doe',
      locale: 'fr' as const
    };
    const { user } = await caller().auth.register(input);
    expect(user.email).toBe('new.user@example.com');
    await expect(caller().auth.register(input)).rejects.toMatchObject({
      code: 'CONFLICT',
      message: 'email-taken'
    });
  });

  it('invalidates the session on logout', async () => {
    const { token } = await caller().auth.login({
      email: DEMO_USER.email,
      password: DEMO_USER.password
    });
    await caller({ token }).auth.logout();
    await expect(caller({ token }).auth.me()).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
  });

  it('limits login attempts per ip', async () => {
    const api = caller({ ip: '203.0.113.77' });
    const attempts = Array.from({ length: 31 }, () =>
      api.auth
        .login({ email: 'nobody@example.com', password: 'x' })
        .catch((error: unknown) => error)
    );
    const results = await Promise.all(attempts);
    expect(results).toContainEqual(expect.objectContaining({ message: 'rate-limited' }));
  });
});

describe('account', () => {
  it('updates the profile', async () => {
    const { api } = await registerUser('profile');
    const updated = await api.account.update({ name: 'Renamed', locale: 'fr' });
    expect(updated).toMatchObject({ name: 'Renamed', locale: 'fr' });
  });

  it('exports the account and its items', async () => {
    const data = await (await loginAsDemo()).account.export();
    expect(data.account.email).toBe(DEMO_USER.email);
    expect(data.items.map(item => item.title)).toEqual([...DEMO_ITEMS]);
  });

  it('deletes the account and its sessions', async () => {
    const { api, email } = await registerUser('remove');
    await api.item.create({ id: crypto.randomUUID(), title: 'Gone soon' });
    await api.account.remove();
    await expect(api.auth.me()).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    await expect(caller().auth.login({ email, password: 'password1' })).rejects.toMatchObject({
      message: 'invalid-credentials'
    });
  });
});
