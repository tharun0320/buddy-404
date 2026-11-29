/**
 * Minimal localization module (Stage 0-1).
 * Essential Tamil ("ta") and Hindi ("hi") navigation/error copy is scheduled
 * for Stage 4 and requires native-speaker review before activation.
 */
export const DEFAULT_LOCALE = 'en';
export const SUPPORTED_LOCALES = Object.freeze(['en', 'ta', 'hi']);

const MESSAGES = Object.freeze({
  en: Object.freeze({
    suggestionFound:
      'I found a real page on Evergreen that looks close to what you typed:',
    suggestionFoundCompact:
      'Closest real page on Evergreen:',
    noMatch:
      'I checked Evergreen’s directory and could not match that address to a real page. The pages people wrote are still safe to visit below.',
  }),
});

/**
 * Resolve active locale safely, defaulting to English until Stage 4 i18n.
 * @param {string} [requested]
 * @returns {string}
 */
export function getLocale(requested) {
  if (requested && Object.prototype.hasOwnProperty.call(MESSAGES, requested)) {
    return requested;
  }
  return DEFAULT_LOCALE;
}

/**
 * Look up a localized string key with English fallback.
 * @param {keyof typeof MESSAGES.en} key
 * @param {string} [locale]
 * @returns {string}
 */
export function t(key, locale = DEFAULT_LOCALE) {
  const active = getLocale(locale);
  const dict = MESSAGES[active] || MESSAGES[DEFAULT_LOCALE];
  return dict[key] || MESSAGES[DEFAULT_LOCALE][key] || '';
}
