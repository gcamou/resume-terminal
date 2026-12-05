/** Site languages. English is the default at `/`; Latin American Spanish lives at `/es`. */
export type Lang = 'en' | 'es';
export const LANGS: Lang[] = ['en', 'es'];

/** The page's language, from Astro's i18n routing (`Astro.currentLocale`). */
export const getLang = (astro: { currentLocale?: string | undefined }): Lang =>
  astro.currentLocale === 'es' ? 'es' : 'en';

/** In a client script: the language of the current page (set on <html lang>). */
export const clientLang = (): Lang => (document.documentElement.lang.startsWith('es') ? 'es' : 'en');

/** Home URL for a language. */
export const homePath = (lang: Lang) => (lang === 'es' ? '/es' : '/');

/** Pick the copy for a language from a `{ en, es }` dictionary. */
export const pick = <T>(lang: Lang, copy: { en: T; es: T }): T => copy[lang];
