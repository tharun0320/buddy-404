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
import { readOutcome, clearOutcome } from './backup.js';
import { initAudio } from './audio.js';
import { buildTerminal } from './side-quests.js';

// Optional side quests are offered only where they cannot interrupt a critical story beat.
const TERMINAL_SCENES = new Set(['opening', 'conversation', 'returning', 'ending-b', 'ending-c', 'ending-d']);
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
function renderRecovery(isHome) {
  const pathEl = document.querySelector('[data-requested-path]');
  const noteEl = document.querySelector('[data-fallback-note]');
  const box = document.querySelector('[data-suggestions]');
  const raw = window.location.pathname;
  const displayPath = formatDisplayPath(raw);
  const locale = getLocale(document.documentElement.lang);
  const [rawMatch] = isHome ? [] : suggestRoutes(raw);
  const match = rawMatch && rawMatch.path !== '/' ? rawMatch : undefined;
  pathEl.textContent = displayPath;
  pathEl.parentElement.hidden = false;
  noteEl.hidden = Boolean(match);
  noteEl.textContent = t(isHome ? 'homeDetailsNote' : 'noMatch', locale);
  if (match) {
    const link = Object.assign(document.createElement('a'), {
      href: match.path,
      className: 'suggestion-link',
      textContent: t('suggest', locale, { path: match.path }),
    });
    link.dataset.realPrefix = t('realPagePrefix', locale);
    box.append(link);
  }
  return { displayPath, match };
}

function initPage() {
  if (document.documentElement.dataset.buddyReady) return; // exactly once
  document.documentElement.dataset.buddyReady = 'true';

  const isHome = document.body.dataset.pageMode === 'home';
  const { displayPath, match } = renderRecovery(isHome);
  const hasMatch = Boolean(match);
  const stage = document.querySelector('[data-room-stage]');
  const controls = document.querySelector('[data-room-controls]');
  const viewport = stage.querySelector('.crt-screen-viewport');
  const led = stage.querySelector('[data-power-led]');
  const page = document.querySelector('main.page');
  const desktopPower = controls.querySelector('[data-monitor-power]');
  const powerBtns = [...document.querySelectorAll('[data-monitor-power]')]; // physical button + mobile control
  const lampBtns = [controls.querySelector('[data-lamp-toggle]'), document.querySelector('[data-room-control="lamp"]')];
  const mobileLamp = document.querySelector('[data-room-control="lamp"]');
  const mobileMonitor = document.querySelector('[data-room-control="monitor"]');
  const settingsToggle = document.querySelector('[data-settings-toggle]');
  const settingsClose = document.querySelector('[data-settings-close]');
  const mobileSettings = document.querySelector('[data-mobile-settings]');
  const settingsDetailsSlot = document.querySelector('[data-settings-details-slot]');
  const talkBtn = document.querySelector('[data-talk-trigger]');
  const homeReplayBtn = document.querySelector('[data-home-replay]');
  const skipBtn = document.querySelector('[data-story-skip]');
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
  const floppyControl = controls.querySelector('.room-hotspot--floppy');
  const telephoneControl = controls.querySelector('.room-hotspot--telephone');
  const storage = getStorage();
  takeFreshParam(storage);
  const outcome = isHome ? null : readOutcome(storage);
  const audio = initAudio();
  const soundCard = document.querySelector('[data-sound-card]');
  const langControl = document.querySelector('[data-lang-control]');
  const langSelect = document.querySelector('[data-lang-select]');
  const sideSlot = panel.querySelector('[data-side-panel]');
  const terminalControls = [controls.querySelector('.room-hotspot--keyboard'), document.querySelector('[data-room-control="terminal"]')];
  let locale = getLocale(navigator.language); // ta-* and hi-* browsers start in their language
  let side = null; // the open optional panel: { kind, opener, built }
  const tr = (key, vars) => t(key, locale, vars);
  // The CRT remains usable below these sizes through the same controls in the safety mount.
  const terminalFits = window.matchMedia('(min-width: 960px) and (min-height: 560px) and (orientation: landscape) and (pointer: fine)');
  const dialogueFits = window.matchMedia('(min-width: 390px) and (min-height: 600px) and (orientation: portrait)');
  const mobileLayout = window.matchMedia('(max-width: 760px), (orientation: portrait), (max-height: 500px)');

  // Buddy: replace the static fallback face with the live one, then wake (Home is already usable).
  const face = createBuddyFace({ id: 'buddy-face-svg', expression: 'asleep' });
  document.querySelector('[data-buddy-face-slot]').replaceChildren(face);
  const opening = 'happy';
  const buddy = initBuddy(face, {
    dialogueEl: document.querySelector('[data-buddy-dialogue]'),
    liveEl: document.querySelector('[data-buddy-live]'),
    initialExpression: opening,
  });
  buddy.wake({ to: opening });

  // Room: hotspot events come from the control stage or the mobile room controls; both live in main.page.
  initRoomHotspots(page);
  const lighting = initRoomLighting(stage, { lampButton: lampBtns, eventRoot: page });
  const floppy = initFloppy(stage, { eventRoot: page }); // lifted by the Stage 3 rescue

  let mobileReadable = false;
  let settingsOpen = false;
  let resumeExpression = opening;
  details.open = false;

  /** Update localized ON/OFF/STANDBY badges on the mobile room controls. */
  function syncRoomControlStates() {
    if (mobileLamp) mobileLamp.dataset.stateLabel = tr(mobileLamp.getAttribute('aria-pressed') === 'true' ? 'stateOn' : 'stateOff');
    if (mobileMonitor) mobileMonitor.dataset.stateLabel = tr(mobileMonitor.getAttribute('aria-pressed') === 'true' ? 'stateOn' : 'stateStandby');
  }

  /** The physical glass stays mounted across English, Tamil, and Hindi. */
  function renderDisplay() {
    const on = stage.dataset.monitor === 'on';
    const isMobile = mobileLayout.matches;
    const desktopStandby = !on && !isMobile;
    const readable = isMobile && mobileReadable;
    const inGlass = on && terminalFits.matches && !readable;
    const { view } = story; // opening | buddy | takeover | utility
    const talking = on && view !== 'opening';
    const mode = { opening: 'opening', buddy: 'conversation', takeover: 'takeover', utility: 'utility' }[view];
    const separateGlassLine = on && view === 'buddy' && !inGlass && dialogueFits.matches && !readable;
    const panelMount = inGlass || desktopStandby ? screenMount : safetyMount;
    const lineMount = storyCard.querySelector('[data-story-dialogue]') ?? (separateGlassLine ? glassDialogue : panel);
    const detailsMount = isMobile ? settingsDetailsSlot : panel;
    const focused = (panel.contains(document.activeElement) || mobileSettings.contains(document.activeElement)) ? document.activeElement : null;

    if (panel.parentElement !== panelMount) panelMount.append(panel);
    panel.hidden = desktopStandby;
    if (dialogueLine.parentElement !== lineMount) lineMount.prepend(dialogueLine);
    if (details.parentElement !== detailsMount) detailsMount.append(details);

    stage.dataset.crtMode = on ? (side ? 'utility' : mode) : 'standby';
    panel.dataset.side = side?.kind ?? '';
    stage.dataset.storyScene = story.scene;
    stage.dataset.storyScreen = story.screen ?? '';
    panel.dataset.storyScreen = story.screen ?? '';
    stage.dataset.signal = story.signal;
    stage.dataset.ghost = String(story.ghost); // Ending D / returning A and D: no face on the glass
    floppyControl.hidden = !(on && story.floppyActive && !side);
    telephoneControl.hidden = !(on && story.connectionActive && !side);
    telephoneControl.toggleAttribute('data-story-target', !telephoneControl.hidden);
    for (const control of terminalControls) control.hidden = !(on && !side && TERMINAL_SCENES.has(story.scene));
    settingsToggle.hidden = !isMobile;
    settingsToggle.setAttribute('aria-expanded', String(isMobile && settingsOpen));
    mobileSettings.hidden = isMobile && !settingsOpen;
    if (isMobile) {
      mobileSettings.setAttribute('role', 'region');
      mobileSettings.setAttribute('aria-label', tr('settingsPanelLabel'));
    } else {
      mobileSettings.removeAttribute('role');
      mobileSettings.removeAttribute('aria-label');
    }
    stage.dataset.terminalPlacement = inGlass ? 'screen' : 'outside';
    stage.dataset.dialoguePlacement = inGlass || separateGlassLine ? 'screen' : 'outside';
    recoveryStatus.hidden = on;
    details.hidden = inGlass || desktopStandby;
    suggestions.hidden = !hasMatch || Boolean(side) || (talking && !readable && !story.showRealRoute);
    talkBtn.hidden = !on || !story.hasChoice || Boolean(side);
    if (homeReplayBtn) {
      homeReplayBtn.hidden = !(isHome && on && !side && story.scene === 'opening' && Boolean(readOutcome(storage)));
    }
    skipBtn.textContent = story.skipLabel ?? '';
    setLang(skipBtn, locale);
    skipBtn.hidden = !on || !story.skipLabel || Boolean(side);
    dialogueLine.hidden = !on || !story.hasDialogue || Boolean(side);
    storyCard.hidden = !on || !storyCard.dataset.card || Boolean(side);
    sideSlot.hidden = !on || !side;
    langNote.hidden = true; // Complete story localization removes the English-only notice.
    readableToggle.hidden = !(on && isMobile);
    readableToggle.setAttribute('aria-pressed', String(readable));
    syncRoomControlStates();
    if (focused && desktopStandby && panel.contains(focused)) {
      desktopPower.focus();
    } else if (focused && (document.activeElement !== focused || focused.closest('[hidden]'))) {
      // A story choice that disappears hands focus to the next choice, never to Home (no accidental exit).
      const storyControl = focused === talkBtn || focused === skipBtn || storyCard.contains(focused);
      const fallback = homeLink.hidden ? (talkBtn.hidden ? panel : talkBtn) : homeLink;
      (focused.closest('[hidden]') ? (storyControl ? (talkBtn.hidden ? panel : talkBtn) : fallback) : focused).focus();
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
    isHome,
    typewriter: () => terminalFits.matches,
    monitorOn: () => stage.dataset.monitor === 'on' && !side, // an open side panel pauses the story like standby
    render: renderDisplay,
    openingExpression: opening,
    floppy,
    eventRoot: page,
    storage,
    outcome,
    sound: {
      cue: (name) => audio.cue(name),
      ambient: (...args) => audio.ambient(...args),
      typeCluster: (ch) => audio.typeCluster(ch),
      stopTyping: () => audio.stopTyping(),
      stopTransient: () => audio.stopTransient(),
      preload: (keys) => audio.preload(keys),
      mute: () => { audio.setEnabled(false); renderSound(); },
    },
    translate: tr,
    locale: () => locale,
  });

  // Buddy Sound Card: off on every load; only this button turns it on.
  const renderSound = () => {
    const state = audio.available ? (audio.enabled ? 'on' : 'off') : 'unavailable';
    soundCard.setAttribute('aria-pressed', String(audio.enabled));
    soundCard.dataset.state = state;
    soundCard.dataset.stateLabel = tr(state === 'on' ? 'stateOn' : state === 'off' ? 'stateOff' : 'stateUnavailable');
    soundCard.disabled = !audio.available;
  };

  /** Full UI + story localization without resetting state, camera, or progress. */
  function applyLocale() {
    document.documentElement.lang = locale;
    for (const el of document.querySelectorAll('[data-i18n]')) { el.textContent = tr(el.dataset.i18n); setLang(el, locale); }
    for (const el of document.querySelectorAll('[data-i18n-label]')) { el.setAttribute('aria-label', tr(el.dataset.i18nLabel)); setLang(el, locale); }
    const link = suggestions.querySelector('a');
    if (link) {
      link.textContent = tr('suggest', { path: match.path });
      link.dataset.realPrefix = tr('realPagePrefix');
      setLang(link, locale);
    }
    const note = details.querySelector('[data-fallback-note]');
    note.textContent = tr(isHome ? 'homeDetailsNote' : 'noMatch');
    setLang(note, locale);
    langSelect.value = locale;
    renderSound();
    story.refresh();
    side?.built?.localize?.(tr);
    renderDisplay();
  }
  langSelect.addEventListener('change', () => { locale = getLocale(langSelect.value); applyLocale(); });

  soundCard.addEventListener('click', () => { audio.toggle(); renderSound(); });
  page.addEventListener('buddy:lamp-requested', () => {
    audio.cue(lighting.getState().lamp ? 'lamp-on' : 'lamp-off');
    syncRoomControlStates();
  });

  /** The optional terminal pauses the story while open. */
  function openSide(opener) {
    if (side || stage.dataset.monitor !== 'on' || !TERMINAL_SCENES.has(story.scene)) return;
    audio.cue('keyboard');
    const built = buildTerminal({
      translate: tr,
      getInfo: () => {
        const record = readOutcome(storage);
        const state = story.getState();
        return {
          ending: state.ending,
          backup: record?.selectedMemoryIds ?? [],
          revealed: Boolean(record && record.completedEnding !== 'A' && record.revealed !== false),
          lamp: lighting.getState().lamp,
          lineDisconnected: state.lineDisconnected,
          isHome,
        };
      },
      onReset: () => { story.replay(); renderDisplay(); },
      onClose: closeSide,
      onKey: (kind = 'keyboard') => audio.cue(kind),
    });
    side = { kind: 'terminal', opener, built };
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
    const back = opener?.isConnected && !opener.hidden && opener.getClientRects().length
      ? opener
      : (talkBtn.hidden ? (homeLink.hidden ? panel : homeLink) : talkBtn);
    back.focus();
  }
  page.addEventListener('buddy:terminal-requested', (e) => openSide(e.target));
  sideSlot.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); closeSide(); } });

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
    if (on) buddy.wake({ to: resumeExpression });
    story.onMonitor(on); // any resumed scene overrides the wake target
    renderDisplay();
    audio.cue(on ? 'wake' : 'sleep');
  };
  for (const button of powerBtns) button.addEventListener('click', () => setMonitor(stage.dataset.monitor !== 'on'));
  document.querySelector('.skip-link').addEventListener('click', (event) => {
    if (!panel.hidden) return;
    event.preventDefault();
    desktopPower.focus();
  });
  for (const query of [terminalFits, dialogueFits, mobileLayout]) query.addEventListener('change', renderDisplay);
  const setSettingsOpen = (open, { restoreFocus = false } = {}) => {
    settingsOpen = Boolean(open);
    renderDisplay();
    if (settingsOpen && mobileLayout.matches) settingsClose.focus();
    else if (restoreFocus && !settingsToggle.hidden) settingsToggle.focus();
  };
  settingsToggle.addEventListener('click', () => setSettingsOpen(!settingsOpen, { restoreFocus: settingsOpen }));
  settingsClose.addEventListener('click', () => setSettingsOpen(false, { restoreFocus: true }));
  mobileSettings.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileLayout.matches && settingsOpen) {
      e.preventDefault();
      setSettingsOpen(false, { restoreFocus: true });
    }
  });
  readableToggle.addEventListener('click', () => {
    mobileReadable = !mobileReadable;
    details.open = mobileReadable;
    renderDisplay();
  });

  // The story owns narrative state. A click completes a typing line first, then advances one beat.
  talkBtn.addEventListener('click', (event) => story.advance(event));
  homeReplayBtn?.addEventListener('click', () => {
    story.replay();
    renderDisplay();
    if (!talkBtn.hidden) talkBtn.focus();
  });
  skipBtn.addEventListener('click', () => story.skip());
  // Following a genuine link during Evergreen's attack is the explicit departure of Ending A.
  panel.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!link.getAttribute('href').startsWith('#')) story.onDeparture();
  });

  for (const el of [...powerBtns, ...lampBtns, soundCard, langControl]) el.hidden = false;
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
