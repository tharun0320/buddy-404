// Production 404 composition. The room and character controllers keep their own state.
// The same semantic terminal is moved between the CRT and the static safety mount.
import { formatDisplayPath, suggestRoutes } from './routes.js';
import { getLocale, t } from './i18n.js';
import { initBuddy } from './buddy.js';
import { createBuddyFace } from './buddy-face.js';
import { initRoomHotspots } from './room-hotspots.js';
import { initRoomLighting } from './room-lighting.js';
import { initFloppy } from './floppy.js';
import { initStory } from './story.js';

/** Requested path + conservative suggestions (textContent only; allowlisted routes only). */
function renderRecovery() {
  const pathEl = document.querySelector('[data-requested-path]');
  const noteEl = document.querySelector('[data-fallback-note]');
  const box = document.querySelector('[data-suggestions]');
  const raw = window.location.pathname;
  const displayPath = formatDisplayPath(raw);
  const locale = getLocale(document.documentElement.lang);
  const [match] = suggestRoutes(raw);
  pathEl.textContent = displayPath;
  pathEl.parentElement.hidden = false;
  noteEl.hidden = Boolean(match);
  noteEl.textContent = t('noMatch', locale);
  if (match) {
    box.append(Object.assign(document.createElement('a'), {
      href: match.path,
      className: 'suggestion-link',
      textContent: `Open ${match.label}`,
    }));
  }
  return { displayPath, match };
}

function initPage() {
  if (document.documentElement.dataset.buddyReady) return; // exactly once
  document.documentElement.dataset.buddyReady = 'true';

  const { displayPath, match } = renderRecovery();
  const hasMatch = Boolean(match);
  const stage = document.querySelector('[data-room-stage]');
  const controls = document.querySelector('[data-room-controls]');
  const viewport = stage.querySelector('.crt-screen-viewport');
  const led = stage.querySelector('[data-power-led]');
  const page = document.querySelector('main.page');
  const powerBtns = [...document.querySelectorAll('[data-monitor-power]')]; // physical button + mobile control
  const lampBtns = [controls.querySelector('[data-lamp-toggle]'), document.querySelector('[data-room-control="lamp"]')];
  const talkBtn = document.querySelector('[data-talk-trigger]');
  const panel = document.querySelector('#recovery');
  const details = panel.querySelector('[data-recovery-details]');
  const suggestions = panel.querySelector('[data-suggestions]');
  const homeLink = panel.querySelector('[data-home-link]');
  const screenMount = document.querySelector('[data-crt-interface]');
  const safetyMount = document.querySelector('[data-safety-mount]');
  const dialogueLine = document.querySelector('[data-dialogue-line]');
  const glassDialogue = document.querySelector('[data-crt-dialogue-slot]');
  const recoveryStatus = document.querySelector('[data-recovery-status]');
  const readableToggle = document.querySelector('[data-readable-toggle]');
  const storyCard = panel.querySelector('[data-story-card]');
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

  let readable = false;
  let resumeExpression = opening;
  details.open = false;

  /** The physical glass stays mounted. Future story modes can replace terminal content here. */
  function renderDisplay() {
    const on = stage.dataset.monitor === 'on';
    const inGlass = on && terminalFits.matches && !readable;
    const { view } = story; // opening | buddy | takeover
    const talking = on && view !== 'opening';
    const mode = { opening: 'opening', buddy: 'conversation', takeover: 'takeover' }[view];
    const separateGlassLine = on && view === 'buddy' && !inGlass && dialogueFits.matches && !readable;
    const panelMount = inGlass ? screenMount : safetyMount;
    const lineMount = separateGlassLine ? glassDialogue : panel;
    const focused = panel.contains(document.activeElement) ? document.activeElement : null;

    if (panel.parentElement !== panelMount) panelMount.append(panel);
    if (dialogueLine.parentElement !== lineMount) lineMount.prepend(dialogueLine);

    stage.dataset.crtMode = on ? mode : 'standby';
    stage.dataset.storyScene = story.scene;
    stage.dataset.signal = story.signal;
    stage.dataset.terminalPlacement = inGlass ? 'screen' : 'outside';
    stage.dataset.dialoguePlacement = inGlass || separateGlassLine ? 'screen' : 'outside';
    recoveryStatus.hidden = on;
    details.hidden = inGlass;
    suggestions.hidden = !hasMatch || (talking && !readable && !story.showRealRoute);
    talkBtn.hidden = !on || !story.hasChoice;
    dialogueLine.hidden = !(on && view === 'buddy');
    storyCard.hidden = !on || !storyCard.dataset.card;
    readableToggle.hidden = !(on && (terminalFits.matches || dialogueFits.matches));
    readableToggle.setAttribute('aria-pressed', String(readable));
    if (focused && (document.activeElement !== focused || focused.closest('[hidden]'))) {
      // A story choice that disappears hands focus to the next choice, never to Home (no accidental exit).
      const storyControl = focused === talkBtn || storyCard.contains(focused);
      (focused.closest('[hidden]') ? (storyControl ? (talkBtn.hidden ? panel : talkBtn) : homeLink) : focused).focus();
    }
  }

  const story = initStory({
    buddy,
    lighting,
    setLed: (state) => { led.dataset.powerState = state; },
    talkBtn,
    cardEl: storyCard,
    liveEl: document.querySelector('[data-buddy-live]'),
    requestedPath: displayPath,
    match,
    typewriter: () => terminalFits.matches && !readable,
    monitorOn: () => stage.dataset.monitor === 'on',
    render: renderDisplay,
    openingExpression: opening,
  });

  const setMonitor = (on) => {
    if (on === (stage.dataset.monitor === 'on')) return;
    if (!on) {
      buddy.stopSpeaking();
      const expression = buddy.getExpression();
      if (expression !== 'asleep' && expression !== 'waking') resumeExpression = expression;
      buddy.sleep();
    }
    stage.dataset.monitor = on ? 'on' : 'standby';
    if (!on) led.dataset.powerState = 'standby';
    viewport.dataset.crtActive = String(on);
    for (const button of powerBtns) button.setAttribute('aria-pressed', String(on));
    story.onMonitor(on); // pauses story timers in standby; restores the scene LED on power-on
    renderDisplay();
    if (on) buddy.wake({ to: resumeExpression });
  };
  for (const button of powerBtns) button.addEventListener('click', () => setMonitor(stage.dataset.monitor !== 'on'));
  for (const query of [terminalFits, dialogueFits]) query.addEventListener('change', renderDisplay);
  readableToggle.addEventListener('click', () => {
    readable = !readable;
    details.open = readable;
    renderDisplay();
  });

  // The story owns narrative state. A click completes a typing line first, then advances one beat.
  talkBtn.addEventListener('click', () => story.advance());

  for (const el of [...powerBtns, ...lampBtns]) el.hidden = false;
  renderDisplay();

  window.BUDDY_STAGE1 = buddy; // character controller (tests + Stage 2 story controller)
  window.BUDDY_ROOM = Object.freeze({ lighting, floppy, setMonitor });
  window.BUDDY_STORY = story; // narrative state + Stage 3 integration point (docs/ARCHITECTURE.md §7)
}

try {
  initPage();
} catch (error) {
  // The static recovery readout (Home + directory) keeps working even if enhancement fails.
  console.error('Buddy could not start; the static recovery links still work.', error);
}
