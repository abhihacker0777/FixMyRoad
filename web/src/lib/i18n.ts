import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../locales/en.json';
import hi from '../locales/hi.json';

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      hi: { translation: hi }
    },
    lng: 'en',
    fallbackLng: 'en',
    initImmediate: false,
    interpolation: {
      escapeValue: false
    }
  });
} else {
  i18n.addResourceBundle('en', 'translation', en, true, true);
  i18n.addResourceBundle('hi', 'translation', hi, true, true);
}

export default i18n;
