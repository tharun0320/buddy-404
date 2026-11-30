/**
 * Essential recovery text in English, Tamil and Hindi (Stage 4).
 * Only the 404 recovery interface is translated; Buddy's story stays in English and says so.
 * Tamil and Hindi are DRAFT translations written without native-speaker review (see docs/STORY.md §8).
 */
export const DEFAULT_LOCALE = 'en';
export const SUPPORTED_LOCALES = Object.freeze(['en', 'ta', 'hi']);
export const LANGUAGE_NAMES = Object.freeze({ en: 'English', ta: 'தமிழ்', hi: 'हिन्दी' });

const MESSAGES = Object.freeze({
  en: Object.freeze({
    noMatch: 'Could not match. See directory.',
    skip: 'Skip to recovery controls',
    notFound: "The page you're looking for isn't here.",
    status: '404 · Page not found',
    home: 'Return home',
    stay: 'Stay with Buddy',
    replay: 'Replay story',
    open: 'Open {label}',
    details: 'Directory and page details',
    requested: 'Requested address',
    directory: 'Evergreen directory',
    about: 'About',
    pricing: 'Pricing',
    contact: 'Contact',
    readable: 'Readable view',
    language: 'Language',
    storyNote: '',
  }),
  ta: Object.freeze({
    noMatch: 'பொருந்தும் பக்கம் இல்லை. கீழே உள்ள அடைவைப் பார்க்கவும்.',
    skip: 'மீட்புக் கட்டுப்பாடுகளுக்குச் செல்லவும்',
    notFound: 'பக்கம் கிடைக்கவில்லை.',
    status: '404 · பக்கம் கிடைக்கவில்லை',
    home: 'முகப்புக்குத் திரும்பவும்',
    stay: 'Buddy-உடன் பேசுங்கள் (ஆங்கிலம்)',
    replay: 'கதையை மீண்டும் தொடங்கவும்',
    open: '{label} பக்கத்தைத் திறக்கவும்',
    details: 'அடைவு மற்றும் பக்க விவரங்கள்',
    requested: 'கேட்கப்பட்ட முகவரி',
    directory: 'Evergreen அடைவு',
    about: 'எங்களைப் பற்றி',
    pricing: 'விலை',
    contact: 'தொடர்பு',
    readable: 'எளிதில் படிக்கும் காட்சி',
    language: 'மொழி',
    storyNote: 'Buddy-யின் கதை தற்போது ஆங்கிலத்தில் மட்டுமே உள்ளது.',
  }),
  hi: Object.freeze({
    noMatch: 'मिलता-जुलता पेज नहीं मिला। नीचे निर्देशिका देखें।',
    skip: 'रिकवरी नियंत्रणों पर जाएँ',
    notFound: 'पेज नहीं मिला।',
    status: '404 · पेज नहीं मिला',
    home: 'मुखपृष्ठ पर जाएँ',
    stay: 'बडी से बात करें (अंग्रेज़ी में)',
    replay: 'कहानी फिर से चलाएँ',
    open: '{label} पेज खोलें',
    details: 'निर्देशिका और पेज विवरण',
    requested: 'माँगा गया पता',
    directory: 'Evergreen निर्देशिका',
    about: 'परिचय',
    pricing: 'मूल्य',
    contact: 'संपर्क',
    readable: 'पढ़ने योग्य दृश्य',
    language: 'भाषा',
    storyNote: 'बडी की कहानी अभी केवल अंग्रेज़ी में है।',
  }),
});

// Destination names for the suggested link (the destination pages themselves are in English).
const PAGE_NAMES = Object.freeze({
  en: { '/': 'Evergreen Home', '/about/': 'About Evergreen', '/pricing/': 'Pricing', '/contact/': 'Contact' },
  ta: { '/': 'Evergreen முகப்பு', '/about/': 'Evergreen பற்றிய', '/pricing/': 'விலை', '/contact/': 'தொடர்பு' },
  hi: { '/': 'Evergreen मुखपृष्ठ', '/about/': 'Evergreen परिचय', '/pricing/': 'मूल्य', '/contact/': 'संपर्क' },
});

/**
 * Resolve active locale safely ("ta-IN" -> "ta"), defaulting to English.
 * @param {string} [requested]
 * @returns {string}
 */
export function getLocale(requested) {
  const base = String(requested || '').toLowerCase().split('-')[0];
  return Object.prototype.hasOwnProperty.call(MESSAGES, base) ? base : DEFAULT_LOCALE;
}

/**
 * Look up a localized string key with English fallback; {name} placeholders are filled from vars.
 * @param {keyof typeof MESSAGES.en} key
 * @param {string} [locale]
 * @param {Record<string, string>} [vars]
 * @returns {string}
 */
export function t(key, locale = DEFAULT_LOCALE, vars = {}) {
  const dict = MESSAGES[getLocale(locale)];
  const text = dict[key] ?? MESSAGES[DEFAULT_LOCALE][key] ?? '';
  return text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
}

/** Localized name for an allowlisted route path. */
export function pageName(path, locale = DEFAULT_LOCALE) {
  return PAGE_NAMES[getLocale(locale)][path] ?? PAGE_NAMES.en[path] ?? path;
}
