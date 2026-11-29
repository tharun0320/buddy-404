import { formatDisplayPath, suggestRoutes } from './routes.js';
import { getLocale, t } from './i18n.js';

function initNotFoundPage() {
  const pathEl = document.querySelector('[data-requested-path]');
  const fallbackNoteEl = document.querySelector('[data-fallback-note]');
  const suggestionsContainer = document.querySelector('[data-suggestions]');

  if (!pathEl || !fallbackNoteEl || !suggestionsContainer) {
    return;
  }

  const locale = getLocale(document.documentElement.lang);
  const rawPathname = window.location.pathname;

  // Render untrusted URL pathname via textContent only (excludes query & hash).
  pathEl.textContent = formatDisplayPath(rawPathname);

  const matches = suggestRoutes(rawPathname);
  suggestionsContainer.replaceChildren();

  if (matches.length === 0) {
    fallbackNoteEl.textContent = t('noMatch', locale);
    return;
  }

  fallbackNoteEl.textContent = t('suggestionFound', locale);

  const list = document.createElement('ul');
  list.className = 'suggestion-list';

  for (const match of matches) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = match.path;
    link.className = 'suggestion-link';

    const title = document.createElement('span');
    title.className = 'suggestion-label';
    title.textContent = match.label;

    const url = document.createElement('code');
    url.className = 'suggestion-path';
    url.textContent = match.path;

    const desc = document.createElement('span');
    desc.className = 'suggestion-desc';
    desc.textContent = match.description;

    link.append(title, url, desc);
    item.append(link);
    list.append(item);
  }

  suggestionsContainer.append(list);
}

initNotFoundPage();
