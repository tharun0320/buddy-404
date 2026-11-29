// Production 404 composition. The room and character controllers keep their own state.
// The same semantic terminal is moved between the CRT and the static safety mount.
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
  { expression: 'relieved', buttonLabel: 'Stay and talk', dialogue: 'Thanks for stopping by, friend. Whenever you’re ready, the real Evergreen pages are right there whenever you need them.' },
]);

/** Requested path + conservative suggestions (textContent only; allowlisted routes only). */
function renderRecovery() {
  const pathEl = document.querySelector('[data-requested-path]');
  const noteEl = document.querySelector('[data-fallback-note]');
  const box = document.querySelector('[data-suggestions]');
  const raw = window.location.pathname;
  const displayPath = formatDisplayPath(raw);
  const locale = getLocale(document.documentElement.lang);
  const matches = suggestRoutes(raw);
  pathEl.textContent = displayPath;
  box.replaceChildren();
  noteEl.hidden = matches.length > 0;
  noteEl.textContent = t('noMatch', locale);
  if (matches.length) {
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
  const page = document.querySelector('main.page');
  const powerBtns = [...document.querySelectorAll('[data-monitor-power]')]; // physical button + mobile control
  const lampBtns = [controls.querySelector('[data-lamp-toggle]'), document.querySelector('[data-room-control="lamp"]')];
  const talkBtn = document.querySelector('[data-talk-trigger]');
  const panel = document.querySelector('#recovery');
  const screenMount = document.querySelector('[data-crt-interface]');
  const safetyMount = document.querySelector('[data-safety-mount]');
  const dialogueLine = document.querySelector('[data-dialogue-line]');
  const glassDialogue = document.querySelector('[data-crt-dialogue-slot]');
  const recoveryStatus = document.querySelector('[data-recovery-status]');
  const readableToggle = document.querySelector('[data-readable-toggle]');
  // The CRT remains usable below these sizes through the same controls in the safety mount.
  const terminalFits = window.matchMedia('(min-width: 960px) and (min-height: 560px) and (orientation: landscape) and (pointer: fine)');
  const dialogueFits = window.matchMedia('(min-width: 390px) and (min-height: 600px) and (orientation: portrait)');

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

  let step = 0;
  let mode = 'opening';
  let readable = false;
  let resumeExpression = opening;

  /** The physical glass stays mounted. Future story modes can replace terminal content here. */
  function renderDisplay() {
    const on = stage.dataset.monitor === 'on';
    const inGlass = on && terminalFits.matches && !readable;
    const talking = on && mode === 'conversation';
    const separateGlassLine = talking && !inGlass && dialogueFits.matches && !readable;
    const panelMount = inGlass ? screenMount : safetyMount;
    const lineMount = separateGlassLine ? glassDialogue : panel;
    const focused = panel.contains(document.activeElement) ? document.activeElement : null;

    if (panel.parentElement !== panelMount) panelMount.append(panel);
    if (dialogueLine.parentElement !== lineMount) lineMount.prepend(dialogueLine);

    stage.dataset.crtMode = on ? mode : 'standby';
    stage.dataset.terminalPlacement = inGlass ? 'screen' : 'outside';
    stage.dataset.dialoguePlacement = inGlass || separateGlassLine ? 'screen' : 'outside';
    recoveryStatus.hidden = on;
    talkBtn.hidden = !on;
    dialogueLine.hidden = !talking;
    readableToggle.hidden = !(on && (terminalFits.matches || dialogueFits.matches));
    readableToggle.setAttribute('aria-pressed', String(readable));
    if (focused && document.activeElement !== focused) {
      (focused.hidden ? panel.querySelector('[data-home-link]') : focused).focus();
    }
  }

  const setMonitor = (on) => {
    if (on === (stage.dataset.monitor === 'on')) return;
    if (!on) {
      buddy.stopSpeaking();
      const expression = buddy.getExpression();
      if (expression !== 'asleep' && expression !== 'waking') resumeExpression = expression;
      buddy.sleep();
    }
    stage.dataset.monitor = on ? 'on' : 'standby';
    led.dataset.powerState = on ? 'normal' : 'standby';
    viewport.dataset.crtActive = String(on);
    for (const button of powerBtns) button.setAttribute('aria-pressed', String(on));
    renderDisplay();
    if (on) buddy.wake({ to: resumeExpression });
  };
  for (const button of powerBtns) button.addEventListener('click', () => setMonitor(stage.dataset.monitor !== 'on'));
  for (const query of [terminalFits, dialogueFits]) query.addEventListener('change', renderDisplay);
  readableToggle.addEventListener('click', () => {
    readable = !readable;
    renderDisplay();
  });

  // Completing a line is presentation only. Each new beat emits the existing story event once.
  talkBtn.addEventListener('click', () => {
    if (stage.dataset.monitor !== 'on') return;
    if (buddy.speaking) { buddy.stopSpeaking(); return; }
    const beat = INTRO_BEATS[step % INTRO_BEATS.length];
    const beatNumber = ++step;
    mode = 'conversation';
    resumeExpression = beat.expression;
    renderDisplay();
    const line = buddy.speak(beat.dialogue, { expression: beat.expression, typewriter: terminalFits.matches && !readable });
    talkBtn.textContent = buddy.speaking ? 'Finish line' : beat.buttonLabel;
    line.then(() => {
      if (step === beatNumber) talkBtn.textContent = beat.buttonLabel;
    });
    window.dispatchEvent(new CustomEvent('buddy:stay-requested', { detail: { step, requestedPath: displayPath } }));
  });

  for (const el of [...powerBtns, ...lampBtns]) el.hidden = false;
  renderDisplay();

  window.BUDDY_STAGE1 = buddy; // character controller (tests + Stage 2 story controller)
  window.BUDDY_ROOM = Object.freeze({ lighting, floppy, setMonitor });
}

try {
  initPage();
} catch (error) {
  // The static recovery readout (Home + directory) keeps working even if enhancement fails.
  console.error('Buddy could not start; the static recovery links still work.', error);
}
