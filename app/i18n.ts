import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { getLocales } from 'expo-localization';
import Storage from 'expo-sqlite/kv-store';
import { Platform } from 'react-native';

import enUSResources from '@/i18n/resources';

export const defaultNS = 'app' as const;

const i18nResources = {
  'en-US': enUSResources,
} as const;

type SupportedLocale = keyof typeof i18nResources;

const isSupportedLocale = (lang: string | null | undefined): lang is SupportedLocale =>
  Boolean(lang && lang in i18nResources);

const resolveDeviceLanguage = (): SupportedLocale => {
  const locale = getLocales()[0];
  const matched = [locale?.languageTag, locale?.languageCode].find(isSupportedLocale);
  return matched ?? 'en-US';
};

const resolveInitialLanguage = (): SupportedLocale => {
  if (Platform.OS !== 'web') {
    try {
      const savedLang = Storage.getItemSync('user-language');
      if (isSupportedLocale(savedLang)) {
        return savedLang;
      }
    } catch {
      // Fall back to device locale if storage is unavailable
    }

    const resolved = resolveDeviceLanguage();
    try {
      Storage.setItemSync('user-language', resolved);
    } catch {
      // Ignore storage write failures during initialization
    }
    return resolved;
  }

  return resolveDeviceLanguage();
};

const userLang = resolveInitialLanguage();

// eslint-disable-next-line import/no-named-as-default-member
i18n.use(initReactI18next).init({
  debug: process.env.APP_VARIANT === 'development',
  lng: userLang,
  fallbackLng: 'en-US',
  defaultNS,
  ns: Object.keys(enUSResources),
  resources: i18nResources,
  initImmediate: false,
  react: {
    useSuspense: false,
  },
});

if (Platform.OS === 'web' && typeof window !== 'undefined') {
  void (async () => {
    try {
      const savedLang = await Storage.getItem('user-language');
      if (isSupportedLocale(savedLang)) {
        if (savedLang !== i18n.language) {
          // eslint-disable-next-line import/no-named-as-default-member
          await i18n.changeLanguage(savedLang);
        }
      } else {
        await Storage.setItem('user-language', userLang);
      }
    } catch {
      // Ignore storage failures on web
    }
  })();
}

export default i18n;
