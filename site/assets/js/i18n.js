/**
 * Minimal Stage 0 localization module.
 * Full Tamil ("ta") and Hindi ("hi") essential UI translations are scheduled
 * for Stage 4 and require native-speaker review before activation.
 */
export const DEFAULT_LOCALE = 'en';
export const SUPPORTED_LOCALES = Object.freeze(['en', 'ta', 'hi']);

const MESSAGES = Object.freeze({
  en: Object.freeze({
    suggestionFound:
      'Buddy found a close match among Evergreen’s human-written pages:',
    noMatch:
      'Buddy checked Evergreen’s directory and could not match that address to a known destination. You can still reach every real page below.',
  }),
});

/**
 * Resolve active locale safely, defaulting to English in Stage 0.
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
