import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTRPC } from '../../services/api';
import { showToast } from '../../services/toast';
import { readApiError } from '@app/api/shared';
import { getVerifyFailureKey } from './mapper';

const RESEND_DELAY_S = 60;

function useCooldown() {
  const [left, setLeft] = useState(RESEND_DELAY_S);
  useEffect(() => {
    if (left <= 0) return undefined;
    const timer = setTimeout(() => setLeft(value => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  return { left, restart: () => setLeft(RESEND_DELAY_S) };
}

export function useVerifyEmail() {
  const { t } = useTranslation();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<{ tone: 'error' | 'info'; text: string } | null>(null);
  const cooldown = useCooldown();
  const fail = (error: unknown) =>
    setMessage({ tone: 'error', text: t(getVerifyFailureKey(readApiError(error))) });

  const verify = useMutation(
    trpc.auth.verifyEmail.mutationOptions({
      onSuccess: user => {
        queryClient.setQueryData(trpc.auth.me.queryKey(), user);
        showToast({ tone: 'success', message: t('verify.done') });
        router.back();
      },
      onError: fail
    })
  );
  const resend = useMutation(
    trpc.auth.resendVerification.mutationOptions({
      onSuccess: () => {
        cooldown.restart();
        setMessage({ tone: 'info', text: t('verify.sent') });
      },
      onError: fail
    })
  );

  return {
    verify: (code: string) => {
      setMessage(null);
      verify.mutate({ code });
    },
    resend: () => {
      setMessage(null);
      resend.mutate();
    },
    verifying: verify.isPending,
    resending: resend.isPending,
    resendIn: cooldown.left,
    message
  };
}
