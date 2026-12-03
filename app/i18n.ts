import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { getLocales } from 'expo-localization';
import Storage from 'expo-sqlite/kv-store';

import resources from '@/i18n/resources';

import enUSApp from '../i18n/locales/en-US/app.json';
import enUSHome from '../i18n/locales/en-US/home.json';

export const defaultNS = 'app' as const;

const initI18n = async () => {
  const savedLang = await Storage.getItem('user-language');
  let userLang = savedLang;

  if (!userLang) {
    const deviceLang = getLocales()[0].languageCode;
    if (deviceLang && deviceLang in resources) {
      userLang = deviceLang;
    } else {
      userLang = 'en-US';
    }
  }

  // eslint-disable-next-line import/no-named-as-default-member
  await i18n.use(initReactI18next).init({
    debug: process.env.APP_VARIANT === 'development',
    lng: userLang,
    fallbackLng: {
      'en-*': ['en-US'],
      'de-*': ['en-US'],
      default: ['en-US'],
    },
    defaultNS,
    resources: {
      'en-US': {
        app: enUSApp,
        home: enUSHome,
      },
    },
    react: {
      useSuspense: false,
    },
  });

  if (!savedLang) {
    await Storage.setItem('user-language', userLang);
  }
};

initI18n();

export default i18n;
