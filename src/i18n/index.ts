import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';
import id from './id.json';
import ja from './ja.json';
import { DEFAULT_LANGUAGE } from './language';

/**
 * Always initialises in the default language, even though the visitor's
 * choice is in localStorage. The prerendered HTML cannot know that value, so
 * reading it here would make the first client render disagree with the server
 * and blow up hydration. I18nProvider switches to the stored language in an
 * effect instead.
 */
if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      id: { translation: id },
      ja: { translation: ja },
    },
    lng: DEFAULT_LANGUAGE,
    fallbackLng: DEFAULT_LANGUAGE,
    interpolation: { escapeValue: false },
  });
}

export default i18n;
