import { useState } from 'react';
import { router } from 'expo-router';
import { useForm } from '@tanstack/react-form';
import { useTranslation } from 'react-i18next';
import { readApiError } from '@app/api/shared';
import { useLocale } from '../../hooks/use-locale';
import { api } from '../../services/api';
import { signIn } from '../../services/auth';
import { loginSchema, registerSchema } from './check';
import { getFailureKey } from './mapper';

export function useLoginForm() {
  const { t } = useTranslation();
  const [failure, setFailure] = useState<string | null>(null);
  const form = useForm({
    defaultValues: { email: '', password: '' },
    validators: { onSubmit: loginSchema },
    onSubmit: async ({ value }) => {
      setFailure(null);
      try {
        const { token } = await api.auth.login.mutate(value);
        await signIn(token);
        router.back();
      } catch (error) {
        setFailure(t(getFailureKey(readApiError(error))));
      }
    }
  });
  return { form, failure };
}

export function useRegisterForm() {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const [failure, setFailure] = useState<string | null>(null);
  const form = useForm({
    defaultValues: { name: '', email: '', password: '' },
    validators: { onSubmit: registerSchema },
    onSubmit: async ({ value }) => {
      setFailure(null);
      try {
        const { token } = await api.auth.register.mutate({ ...value, locale });
        await signIn(token);
        router.replace('/verify-email');
      } catch (error) {
        setFailure(t(getFailureKey(readApiError(error))));
      }
    }
  });
  return { form, failure };
}
