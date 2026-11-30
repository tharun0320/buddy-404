// Production 404 composition. The room and character controllers keep their own state.
// The same semantic terminal is moved between the CRT and the static safety mount.
import { formatDisplayPath, suggestRoutes } from './routes.js';
import { getLocale, t, pageName } from './i18n.js';
import { initBuddy } from './buddy.js';
import { createBuddyFace } from './buddy-face.js';
import { initRoomHotspots } from './room-hotspots.js';
import { initRoomLighting } from './room-lighting.js';
import { initFloppy } from './floppy.js';
import { initStory } from './story.js';
import { readOutcome, clearOutcome } from './backup.js';
import { initAudio } from './audio.js';
import { buildTerminal, buildLineInspection } from './side-quests.js';

// Optional side quests are offered only where they cannot interrupt a critical story beat.
const TERMINAL_SCENES = new Set(['opening', 'conversation', 'returning', 'ending-b', 'ending-c', 'ending-d']);
const LINE_SCENES = new Set(['rescue', 'backup']);
const setLang = (el, locale) => { if (locale === 'en') el.removeAttribute('lang'); else el.lang = locale; };

/** localStorage can be missing or throw (privacy modes); the story then simply does not persist. */
function getStorage() {
  try { return window.localStorage; } catch { return null; }
}

/** ?fresh resets only Buddy's own record, once, then leaves the address as it was without it. */
function takeFreshParam(storage) {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('fresh')) return;
  clearOutcome(storage);
  params.delete('fresh');
  const query = params.toString();
  try { history.replaceState(history.state, '', window.location.pathname + (query ? `?${query}` : '') + window.location.hash); } catch { /* keep going */ }
}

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
      textContent: t('open', locale, { label: pageName(match.path, locale) }),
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
  const langNote = document.querySelector('.recovery__lang-note');
  const storyCard = panel.querySelector('[data-story-card]');
  // The floppy can be chosen only while the rescue asks for it (desktop hotspot or mobile room control).
  const floppyControls = [controls.querySelector('.room-hotspot--floppy'), document.querySelector('[data-room-control="floppy"]')];
  const storage = getStorage();
  takeFreshParam(storage);
  const outcome = readOutcome(storage);
  const audio = initAudio();
  const soundCard = document.querySelector('[data-sound-card]');
  const langControl = document.querySelector('[data-lang-control]');
  const langSelect = document.querySelector('[data-lang-select]');
  const sideSlot = panel.querySelector('[data-side-panel]');
  const terminalControls = [controls.querySelector('.room-hotspot--keyboard'), document.querySelector('[data-room-control="terminal"]')];
  const lineControls = [controls.querySelector('.room-hotspot--telephone'), document.querySelector('[data-room-control="telephone"]')];
  let locale = getLocale(navigator.language); // ta-* and hi-* browsers start in their language
  let side = null; // the open optional panel: { kind, opener, built }
  let lineDisconnected = false;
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
  const floppy = initFloppy(stage, { eventRoot: page }); // lifted by the Stage 3 rescue

  let readable = false;
  let resumeExpression = opening;
  details.open = false;

  /** The physical glass stays mounted. Future story modes can replace terminal content here. */
  function renderDisplay() {
    const on = stage.dataset.monitor === 'on';
    // Tamil and Hindi recovery uses the roomier panel below the glass so longer words never clip.
    const inGlass = on && terminalFits.matches && !readable && locale === 'en';
    const { view } = story; // opening | buddy | takeover | utility
    const talking = on && view !== 'opening';
    const mode = { opening: 'opening', buddy: 'conversation', takeover: 'takeover', utility: 'utility' }[view];
    const separateGlassLine = on && view === 'buddy' && !inGlass && dialogueFits.matches && !readable;
    const panelMount = inGlass ? screenMount : safetyMount;
    const lineMount = separateGlassLine ? glassDialogue : panel;
    const focused = panel.contains(document.activeElement) ? document.activeElement : null;

    if (panel.parentElement !== panelMount) panelMount.append(panel);
    if (dialogueLine.parentElement !== lineMount) lineMount.prepend(dialogueLine);

    stage.dataset.crtMode = on ? (side ? 'utility' : mode) : 'standby';
    panel.dataset.side = side?.kind ?? '';
    stage.dataset.storyScene = story.scene;
    stage.dataset.signal = story.signal;
    stage.dataset.ghost = String(story.ghost); // Ending D / returning A and D: no face on the glass
    for (const control of floppyControls) control.hidden = !(on && story.floppyActive && !side);
    for (const control of terminalControls) control.hidden = !(on && !side && TERMINAL_SCENES.has(story.scene));
    for (const control of lineControls) control.hidden = !(on && !side && !lineDisconnected && LINE_SCENES.has(story.scene));
    stage.dataset.terminalPlacement = inGlass ? 'screen' : 'outside';
    stage.dataset.dialoguePlacement = inGlass || separateGlassLine ? 'screen' : 'outside';
    recoveryStatus.hidden = on;
    details.hidden = inGlass;
    suggestions.hidden = !hasMatch || Boolean(side) || (talking && !readable && !story.showRealRoute);
    talkBtn.hidden = !on || !story.hasChoice || Boolean(side);
    dialogueLine.hidden = !(on && view === 'buddy') || Boolean(side);
    storyCard.hidden = !on || !storyCard.dataset.card || Boolean(side);
    sideSlot.hidden = !on || !side;
    langNote.hidden = locale === 'en' || Boolean(side);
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
    monitorOn: () => stage.dataset.monitor === 'on' && !side, // an open side panel pauses the story like standby
    render: renderDisplay,
    openingExpression: opening,
    floppy,
    eventRoot: page,
    storage,
    outcome,
    sound: { cue: (name) => audio.cue(name), ambient: (on) => audio.ambient(on) },
    translate: (key) => t(key, locale),
    locale: () => locale,
  });

  /** Essential recovery text only; the story itself stays in English (and says so). */
  function applyLocale() {
    for (const el of document.querySelectorAll('[data-i18n]')) { el.textContent = t(el.dataset.i18n, locale); setLang(el, locale); }
    for (const el of document.querySelectorAll('[data-i18n-label]')) { el.setAttribute('aria-label', t(el.dataset.i18nLabel, locale)); setLang(el, locale); }
    const link = suggestions.querySelector('a');
    if (link) { link.textContent = t('open', locale, { label: pageName(match.path, locale) }); setLang(link, locale); }
    const note = panel.querySelector('[data-fallback-note]');
    note.textContent = t('noMatch', locale);
    setLang(note, locale);
    langSelect.value = locale;
    story.refresh();
    renderDisplay();
  }
  langSelect.addEventListener('change', () => { locale = getLocale(langSelect.value); applyLocale(); });

  // Buddy Sound Card: off on every load; only this button turns it on.
  const renderSound = () => {
    soundCard.setAttribute('aria-pressed', String(audio.enabled));
    soundCard.dataset.state = audio.available ? (audio.enabled ? 'on' : 'off') : 'unavailable';
    soundCard.disabled = !audio.available;
  };
  soundCard.addEventListener('click', () => { audio.toggle(); renderSound(); });
  page.addEventListener('buddy:lamp-requested', () => audio.cue('lamp'));

  /** Optional panels (terminal, line inspection) share the panel and pause the story while open. */
  function openSide(kind, opener) {
    if (side || stage.dataset.monitor !== 'on') return;
    const built = kind === 'terminal'
      ? buildTerminal({
        getInfo: () => {
          const record = readOutcome(storage);
          return {
            ending: story.getState().ending,
            backup: record?.selectedMemoryIds ?? [],
            revealed: Boolean(record && record.completedEnding !== 'A' && record.revealed !== false),
            lamp: lighting.getState().lamp,
            lineDisconnected,
          };
        },
        onReset: () => { story.replay(); renderDisplay(); },
        onClose: closeSide,
        onKey: () => audio.cue('keyboard'),
      })
      : buildLineInspection({
        disconnected: lineDisconnected,
        onDisconnect: () => { lineDisconnected = true; audio.cue('telephone-disconnect'); },
        onClose: closeSide,
      });
    side = { kind, opener, built };
    sideSlot.replaceChildren(built.root);
    story.onMonitor(false);
    renderDisplay();
    built.focus();
  }
  function closeSide() {
    if (!side) return;
    const { opener } = side;
    side = null;
    sideSlot.replaceChildren();
    if (stage.dataset.monitor === 'on') story.onMonitor(true);
    renderDisplay();
    const back = opener?.isConnected && !opener.hidden && opener.getClientRects().length ? opener : (talkBtn.hidden ? homeLink : talkBtn);
    back.focus();
  }
  page.addEventListener('buddy:terminal-requested', (e) => openSide('terminal', e.target));
  page.addEventListener('buddy:connection-requested', (e) => openSide('line', e.target));
  sideSlot.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); closeSide(); } });
  window.addEventListener('buddy:story-scene', (e) => { if (e.detail.scene === 'opening') lineDisconnected = false; });

  const setMonitor = (on) => {
    if (on === (stage.dataset.monitor === 'on')) return;
    if (!on) {
      if (side) { side = null; sideSlot.replaceChildren(); } // standby closes an optional panel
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
    audio.cue(on ? 'wake' : 'sleep');
  };
  for (const button of powerBtns) button.addEventListener('click', () => setMonitor(stage.dataset.monitor !== 'on'));
  for (const query of [terminalFits, dialogueFits]) query.addEventListener('change', renderDisplay);
  readableToggle.addEventListener('click', () => {
    readable = !readable;
    details.open = readable;
    renderDisplay();
  });

  // The story owns narrative state. A click completes a typing line first, then advances one beat.
  talkBtn.addEventListener('click', (event) => story.advance(event));
  // Following a genuine link during Evergreen's attack is the explicit departure of Ending A.
  panel.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!link.getAttribute('href').startsWith('#')) story.onDeparture();
  });

  for (const el of [...powerBtns, ...lampBtns, soundCard, langControl]) el.hidden = false;
  renderSound();
  story.start();
  applyLocale();

  window.BUDDY_STAGE1 = buddy; // character controller (tests + Stage 2 story controller)
  window.BUDDY_ROOM = Object.freeze({ lighting, floppy, setMonitor });
  window.BUDDY_AUDIO = audio; // Stage 4 sound controller (tests inspect getState())
  window.BUDDY_STORY = story; // narrative state + Stage 3 integration point (docs/ARCHITECTURE.md §7)
}

try {
  initPage();
} catch (error) {
  // The static recovery readout (Home + directory) keeps working even if enhancement fails.
  console.error('Buddy could not start; the static recovery links still work.', error);
}
