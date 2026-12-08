'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { readApiError } from '@app/api/shared';
import { setToken } from '@/services/session';
import { useTRPC, useTRPCClient } from '@/services/trpc';
import { getErrorText, type AuthMode } from './mapper';

export interface AuthValues {
  name: string;
  email: string;
  password: string;
}

export function useAuthForm(mode: AuthMode) {
  const client = useTRPCClient();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async ({ name, email, password }: AuthValues) => {
    setError(null);
    setPending(true);
    try {
      const { token } =
        mode === 'login'
          ? await client.auth.login.mutate({ email, password })
          : await client.auth.register.mutate({ name, email, password, locale: 'en' });
      queryClient.clear();
      setToken(token);
    } catch (caught) {
      setError(getErrorText(readApiError(caught)));
    } finally {
      setPending(false);
    }
  };

  return { submit, error, pending };
}

export function useSignOut() {
  const client = useTRPCClient();
  const queryClient = useQueryClient();
  return async () => {
    await client.auth.logout.mutate().catch(() => undefined);
    setToken(null);
    queryClient.clear();
  };
}

export function useItemActions() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: trpc.item.list.queryKey() });
  return {
    create: useMutation(trpc.item.create.mutationOptions({ onSuccess: refresh })),
    remove: useMutation(trpc.item.remove.mutationOptions({ onSuccess: refresh }))
  };
}

export function useVerifyEmail() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  return {
    verify: useMutation(
      trpc.auth.verifyEmail.mutationOptions({
        onSuccess: user => queryClient.setQueryData(trpc.auth.me.queryKey(), user)
      })
    ),
    resend: useMutation(trpc.auth.resendVerification.mutationOptions())
  };
}
