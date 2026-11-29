// Stage 1L — single production initialisation for site/404.html.
// Progressive enhancement: the static page already explains the 404 and links home + the directory;
// this only adds route recovery, Buddy, the lamp and the monitor power button.
// Responsibilities stay in their modules: routes/i18n (recovery), buddy* (character + dialogue),
// room-lighting (moods + lamp), floppy (physical disk), room-hotspots (hotspot events).
import { formatDisplayPath, suggestRoutes } from './routes.js';
import { getLocale, t } from './i18n.js';
import { initBuddy } from './buddy.js';
import { createBuddyFace } from './buddy-face.js';
import { initRoomHotspots } from './room-hotspots.js';
import { initRoomLighting } from './room-lighting.js';
import { initFloppy } from './floppy.js';

// Existing approved Stage 1 introduction (wording unchanged). Stage 2 continues from buddy:stay-requested.
const INTRO_BEATS = Object.freeze([
  { expression: 'happy', buttonLabel: 'Ask about this room', dialogue: 'You stayed? Nobody ever stays on a 404 anymore. The pages people wrote on Evergreen are still real—stick to those.' },
  { expression: 'curious', buttonLabel: 'Say hello again', dialogue: 'Everything down here still works the honest way. That 3.5-inch drive, the desk lamp, the old telephone line—all of it remembers what the web used to feel like.' },
  { expression: 'relieved', buttonLabel: 'Stay and talk to Buddy', dialogue: 'Thanks for stopping by, friend. Whenever you’re ready, the real Evergreen pages are right there whenever you need them.' },
]);

/** Requested path + conservative suggestions (textContent only; allowlisted routes only). */
function renderRecovery() {
  const pathEl = document.querySelector('[data-requested-path]');
  const noteEl = document.querySelector('[data-fallback-note]');
  const compactNote = document.querySelector('[data-compact-suggestion]');
  const box = document.querySelector('[data-suggestions]');
  const raw = window.location.pathname;
  const displayPath = formatDisplayPath(raw);
  const locale = getLocale(document.documentElement.lang);
  const matches = suggestRoutes(raw);
  pathEl.textContent = displayPath;
  box.replaceChildren();
  noteEl.textContent = t(matches.length ? 'suggestionFound' : 'noMatch', locale);
  if (matches.length) {
    compactNote.textContent = t('suggestionFoundCompact', locale);
    compactNote.hidden = false;
    const list = document.createElement('ul');
    list.className = 'suggestion-list';
    for (const match of matches) {
      const link = Object.assign(document.createElement('a'), { href: match.path, className: 'suggestion-link' });
      const row = Object.assign(document.createElement('span'), { className: 'suggestion-row' });
      const label = Object.assign(document.createElement('span'), { className: 'suggestion-label', textContent: `Open ${match.label}` });
      const code = Object.assign(document.createElement('code'), { className: 'suggestion-path', textContent: match.path });
      code.setAttribute('translate', 'no');
      const desc = Object.assign(document.createElement('span'), { className: 'suggestion-desc', textContent: match.description });
      row.append(label, code);
      link.append(row, desc);
      const item = document.createElement('li');
      item.append(link);
      list.append(item);
    }
    box.append(list);
  }
  return { displayPath, hasMatch: matches.length > 0 };
}

function initPage() {
  if (document.documentElement.dataset.buddyReady) return; // exactly once
  document.documentElement.dataset.buddyReady = 'true';

  const { displayPath, hasMatch } = renderRecovery();
  const stage = document.querySelector('[data-room-stage]');
  const controls = document.querySelector('[data-room-controls]');
  const viewport = stage.querySelector('.crt-screen-viewport');
  const led = stage.querySelector('[data-power-led]');
  const recoveryStatus = document.querySelector('[data-recovery-status]');
  const page = document.querySelector('main.page');
  const powerBtns = [...document.querySelectorAll('[data-monitor-power]')]; // physical button + mobile control
  const lampBtns = [controls.querySelector('[data-lamp-toggle]'), document.querySelector('[data-room-control="lamp"]')];
  const talkBtn = document.querySelector('[data-talk-trigger]');
  // keep in sync with the mobile-camera media query in buddy.css
  const mobile = window.matchMedia('(max-width: 760px), (orientation: portrait), (max-height: 500px)');

  // Buddy: replace the static fallback face with the live one, then wake (Home is already usable).
  const face = createBuddyFace({ id: 'buddy-face-svg', expression: 'asleep' });
  document.querySelector('[data-buddy-face-slot]').replaceChildren(face);
  const opening = hasMatch ? 'happy' : 'curious';
  const buddy = initBuddy(face, {
    dialogueEl: document.querySelector('[data-buddy-dialogue]'),
    liveEl: document.querySelector('[data-buddy-live]'),
    initialExpression: opening,
  });
  buddy.wake({ to: opening });

  // Room: hotspot events come from the control stage; lighting and floppy state live on the scene stage.
  // Hotspot events come from the control stage or the mobile room controls; both live in main.page.
  initRoomHotspots(page);
  const lighting = initRoomLighting(stage, { lampButton: lampBtns, eventRoot: page });
  const floppy = initFloppy(stage, { eventRoot: page }); // ready for Stage 3; its triggers stay hidden

  // Monitor power: on <-> standby. Standby only darkens the fictional CRT; recovery stays usable.
  const setMonitor = (on) => {
    stage.dataset.monitor = on ? 'on' : 'standby';
    led.dataset.powerState = on ? 'normal' : 'standby';
    viewport.dataset.crtActive = String(on);
    recoveryStatus.hidden = on;
    for (const b of powerBtns) b.setAttribute('aria-pressed', String(on));
    if (on) buddy.wake({ to: 'happy' });
    else { buddy.stopSpeaking(); buddy.sleep(); }
  };
  for (const b of powerBtns) b.addEventListener('click', () => setMonitor(stage.dataset.monitor !== 'on'));

  // "Stay and talk to Buddy": a click while a line is still typing completes it (no event);
  // otherwise it advances one beat and dispatches buddy:stay-requested exactly once.
  let step = 0;
  talkBtn.addEventListener('click', () => {
    if (buddy.speaking) { buddy.stopSpeaking(); return; }
    if (stage.dataset.monitor !== 'on') setMonitor(true);
    const beat = INTRO_BEATS[step % INTRO_BEATS.length];
    step += 1;
    stage.dataset.crtMode = 'talk';
    // mobile camera: the line is read in the readout, so show it whole instead of typing it in the small CRT
    buddy.speak(beat.dialogue, { expression: beat.expression, typewriter: !mobile.matches });
    talkBtn.textContent = beat.buttonLabel;
    window.dispatchEvent(new CustomEvent('buddy:stay-requested', { detail: { step, requestedPath: displayPath } }));
  });

  for (const el of [...powerBtns, ...lampBtns, talkBtn]) el.hidden = false; // JS-only controls appear once they work

  window.BUDDY_STAGE1 = buddy; // character controller (tests + Stage 2 story controller)
  window.BUDDY_ROOM = Object.freeze({ lighting, floppy, setMonitor });
}

try {
  initPage();
} catch (error) {
  // The static recovery readout (Home + directory) keeps working even if enhancement fails.
  console.error('Buddy could not start; the static recovery links still work.', error);
}
