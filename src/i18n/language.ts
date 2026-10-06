export const SUPPORTED_LANGUAGES = ['en', 'id', 'ja'] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'en';

/** Same key the Vite app wrote, so a returning visitor keeps their choice. */
const STORAGE_KEY = 'language';

export function getStoredLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  const raw = window.localStorage.getItem(STORAGE_KEY) ?? '';
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(raw)
    ? (raw as Language)
    : DEFAULT_LANGUAGE;
}

export function setStoredLanguage(language: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, language);
}
