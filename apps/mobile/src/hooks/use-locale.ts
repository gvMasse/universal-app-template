import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@app/api/shared';
import { api } from '../services/api';
import { getToken } from '../services/session';
import { saveLocale } from '../translations';

export function useLocale() {
  const { i18n } = useTranslation();
  const locale: Locale = isLocale(i18n.language) ? i18n.language : DEFAULT_LOCALE;

  const setLocale = useCallback(
    async (next: Locale) => {
      await saveLocale(next);
      await i18n.changeLanguage(next);
      if (getToken()) await api.account.update.mutate({ locale: next }).catch(() => undefined);
    },
    [i18n]
  );

  return { locale, setLocale };
}
