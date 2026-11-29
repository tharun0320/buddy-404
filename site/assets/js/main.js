import { formatDisplayPath, suggestRoutes } from './routes.js';
import { getLocale, t } from './i18n.js';
import { createBuddyController } from './buddy.js';

function initNotFoundPage() {
  const pathEl = document.querySelector('[data-requested-path]');
  const fallbackNoteEl = document.querySelector('[data-fallback-note]');
  const suggestionsContainer = document.querySelector('[data-suggestions]');

  if (!pathEl || !fallbackNoteEl || !suggestionsContainer) {
    return;
  }

  const locale = getLocale(document.documentElement.lang);
  const rawPathname = window.location.pathname;
  const displayPath = formatDisplayPath(rawPathname);

  // Render untrusted URL pathname via textContent only (excludes query & hash).
  pathEl.textContent = displayPath;

  const matches = suggestRoutes(rawPathname);
  suggestionsContainer.replaceChildren();

  if (matches.length === 0) {
    fallbackNoteEl.textContent = t('noMatch', locale);
  } else {
    fallbackNoteEl.textContent = t('suggestionFound', locale);

    const list = document.createElement('ul');
    list.className = 'suggestion-list';

    for (const match of matches) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = match.path;
      link.className = 'suggestion-link';

      const mainRow = document.createElement('span');
      mainRow.className = 'suggestion-row';

      const title = document.createElement('span');
      title.className = 'suggestion-label';
      title.textContent = `Open ${match.label}`;

      const url = document.createElement('code');
      url.className = 'suggestion-path';
      url.setAttribute('translate', 'no');
      url.textContent = match.path;

      mainRow.append(title, url);

      const desc = document.createElement('span');
      desc.className = 'suggestion-desc';
      desc.textContent = match.description;

      link.append(mainRow, desc);
      item.append(link);
      list.append(item);
    }

    suggestionsContainer.append(list);
  }

  // Initialize Stage 1 character expressions, desk lighting, and intro hook.
  const buddy = createBuddyController({
    roomEl: document.querySelector('[data-room-stage]'),
    faceEl: document.querySelector('[data-buddy-face]'),
    dialogueEl: document.querySelector('[data-buddy-dialogue]'),
    whisperEl: document.querySelector('[data-crt-whisper]'),
    talkButtonEl: document.querySelector('[data-talk-trigger]'),
    lampButtonEl: document.querySelector('[data-lamp-toggle]'),
    faceButtonEl: document.querySelector('[data-face-trigger]'),
    propButtons: Array.from(document.querySelectorAll('[data-inspect-note]')),
    requestedPath: displayPath,
  });

  buddy.runOpeningWake(matches.length > 0);

  // Expose Stage 1 controller cleanly for Stage 2 integration & QA testing.
  window.BUDDY_STAGE1 = buddy;
}

initNotFoundPage();
