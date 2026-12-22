import { getStored, setStored } from '../../src/services/storage.web';

const values = new Map<string, string>();

beforeAll(() => {
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key)
    }
  });
});

it('keeps a value in the browser, where SecureStore does not exist', async () => {
  expect(getStored('token')).toBeNull();
  await setStored('token', 'abc');
  expect(getStored('token')).toBe('abc');
  await setStored('token', null);
  expect(getStored('token')).toBeNull();
});
