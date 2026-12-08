import { useState } from 'react';
import { loginInput, readApiError } from '@app/api/shared';
import { api, queryClient } from '../../services/api';
import { setToken } from '../../services/session';
import { getSignInError } from './mapper';

export function useSignIn() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (values: { email: string; password: string }) => {
    const parsed = loginInput.safeParse(values);
    if (!parsed.success) return setError('Enter an e-mail and a password.');
    setError(null);
    setPending(true);
    try {
      const { token } = await api.auth.login.mutate(parsed.data);
      queryClient.clear();
      await setToken(token);
    } catch (caught) {
      setError(getSignInError(readApiError(caught)));
    } finally {
      setPending(false);
    }
  };

  return { submit, error, pending };
}
