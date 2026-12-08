import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import * as SecureStore from 'expo-secure-store';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@app/api/shared';
import en from './en.json';
import fr from './fr.json';

const LOCALE_KEY = 'app.locale';

export function getInitialLocale(): Locale {
  const saved = SecureStore.getItem(LOCALE_KEY);
  if (isLocale(saved)) return saved;
  const device = getLocales()[0]?.languageCode;
  return isLocale(device) ? device : DEFAULT_LOCALE;
}

export function saveLocale(locale: Locale) {
  SecureStore.setItem(LOCALE_KEY, locale);
}

const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: getInitialLocale(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
});

export { i18n };
