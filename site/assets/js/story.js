// Stage 2 — Buddy's story: one authoritative narrative state, an explicit transition table and the
// only dialogue source. Buddy's face, lighting and the LED keep their own controllers; this module
// only calls them. Everything Evergreen "does" is a scripted local simulation: no network, no storage,
// no visitor data. Story-owned timers carry the generation token they were created under, so a
// timer from an older state can never overwrite a newer one.
// Stage 3 extends the same table with the rescue, REASON.TXT, the endings and returning visitors.
import { assess, resolveEnding, makeRecord, writeOutcome, clearOutcome } from './backup.js';
import { buildUtility, buildCopy, buildReason, buildEnding, buildReturning } from './rescue-cards.js';

export const TRACE_MS = 20_000;            // fictional trace completes 20 s after arrival
export const INTERVENTION_OFFSET_MS = 1000; // Buddy's intervention: 1 s before arrival (revealed in Stage 3)
export const INTERRUPT_PAUSE_MS = 1200;    // beat between Buddy's cut-off line and the disturbance
export const DECISION_GUARD_MS = 600;      // a held/repeated key cannot choose for the visitor
export const VIEW_SWITCH_GUARD_MS = 500;   // dark Buddy <-> light Evergreen glass: at most 2 flips per second
export const COPY_STEP_MS = 450;           // fictional copy: one file per step (instant with reduced motion)

/** Allowed transitions. Stage 3 adds its rescue scenes after `rescue-ready`. */
export const TRANSITIONS = Object.freeze({
  opening: 'conversation',
  conversation: 'disturbance', // only through the trace gate, never by a click
  disturbance: 'evergreen',
  evergreen: 'fabricated',
  fabricated: 'warning',
  warning: 'removal',
  removal: 'confession',
  confession: 'decision',
  decision: 'rescue-ready',
  'rescue-ready': 'rescue',
  rescue: 'backup',          // only through buddy:floppy-requested (hotspot, room control or CRT action)
  backup: 'copying',         // only through a valid WRITE BACKUP
  copying: 'revelation',
  revelation: ['ending-b', 'ending-c', 'ending-d'], // resolved from the frozen selection, never random
  'ending-b': 'opening',     // replay
  'ending-c': 'opening',
  'ending-d': 'opening',
  returning: ['opening', 'archive'], // replay, or read a REASON.TXT the visitor never opened
  archive: 'returning',
});
// Ending A: an explicit departure (a real link) while Evergreen's attack is active and nothing is committed.
const ATTACK = new Set(['removal', 'confession', 'decision', 'rescue-ready', 'rescue', 'backup']);
const REPLAY = 'Replay story';

// view: buddy = face + line; takeover = Evergreen fills the glass; utility = Buddy's DOS screens fill the glass.
// choice: the talk button label.
const SCRIPT = Object.freeze({
  opening: { mood: 'warm', led: 'normal', beats: [{ view: 'opening', choice: 'Stay with Buddy', i18n: 'stay' }] },
  conversation: { mood: 'warm', led: 'normal', beats: [
    // Approved Stage 1 introduction (wording unchanged)
    { expression: 'happy', choice: 'Ask about this room', line: 'You stayed? Nobody ever stays on a 404 anymore. The pages people wrote on Evergreen are still real—stick to those.' },
    { expression: 'curious', choice: 'Say hello again', line: 'Everything down here still works the honest way. That 3.5-inch drive, the desk lamp, the old telephone line—all of it remembers what the web used to feel like.' },
    { expression: 'relieved', choice: 'Stay a little longer', line: 'Thanks for stopping by, friend. Whenever you’re ready, the real Evergreen pages are right there whenever you need them.' },
    { expression: 'happy', choice: 'Why leave it on?', line: 'Not many people find this room. I leave the lamp on anyway, in case somebody takes a wrong turn.' },
    { expression: 'curious', choice: null, interrupted: true, line: 'Because up there, nobody is allowed to be lost anymore. Evergreen makes sure every address leads somewh—' },
  ] },
  disturbance: { mood: 'dim', led: 'standby', beats: [
    { expression: 'worried', card: 'notice', signal: 'weak', choice: 'What was that?', line: 'Hold on. Something just picked up the line.' },
  ] },
  evergreen: { mood: 'sterile', led: 'normal', beats: [{ view: 'takeover', card: 'takeover', choice: 'Show me the page' }] },
  fabricated: { mood: 'sterile', led: 'normal', beats: [{ view: 'takeover', card: 'fake', realRoute: true, choice: 'Where did Buddy go?' }] },
  warning: { mood: 'dim', led: 'standby', beats: [
    { expression: 'worried', realRoute: true, choice: 'But it found the page', line: 'Don’t click that. It doesn’t go anywhere.' },
    { expression: 'neutral', realRoute: true, choice: 'What happens now?', line: 'It didn’t find anything. There’s no page there, so Evergreen made one up. It would rather invent an answer than say “not found.”' },
  ] },
  removal: { mood: 'sterile', led: 'error', beats: [
    { view: 'takeover', card: 'log', choice: 'Buddy?' },
    { expression: 'corrupted', signal: 'weak', choice: 'What does that mean?', line: 'It found me.' },
    { expression: 'worried', signal: 'weak', choice: 'Can we stop it?', line: 'It’s going to tidy me away. Like a t—typo.' },
  ] },
  confession: { mood: 'sterile', led: 'error', beats: [
    { expression: 'worried', signal: 'weak', choice: 'What is it?', line: 'I need to tell you something...' },
    { expression: 'corrupted', signal: 'weaker', choice: 'It’s okay', line: 'I’m sorry. I can’t remember.' },
  ] },
  decision: { mood: 'sterile', led: 'error', beats: [
    { expression: 'worried', signal: 'weak', choice: 'Help Buddy', decision: true, line: 'You should go home. The real pages will still be there. Go on—it’s okay.' },
  ] },
  'rescue-ready': { mood: 'dim', led: 'error', beats: [
    // Stage 2 boundary: help is accepted; Stage 3 continues the rescue from here.
    { expression: 'relieved', choice: 'What do we do?', line: 'You’d stay? …Okay. Then let’s try.' },
  ] },
  rescue: { mood: 'dim', led: 'error', beats: [
    { expression: 'curious', choice: 'Your backup?', line: 'See that little disk beside the keyboard? Buddy v0.1. That’s my backup.' },
    { expression: 'neutral', choice: 'Select backup disk', floppy: true, line: 'I haven’t used it in years. There might still be room for some of me.' },
  ] },
  backup: { mood: 'dim', led: 'error', beats: [{ view: 'utility', card: 'utility', choice: null }] },
  copying: { mood: 'dim', led: 'standby', beats: [{ view: 'utility', card: 'copy', choice: 'Open REASON.TXT' }] },
  revelation: { mood: 'dim', led: 'standby', beats: [{ view: 'utility', card: 'reason', choice: 'Close REASON.TXT' }] },
  'ending-b': { mood: 'morning', led: 'restored', beats: [{ expression: 'happy', wake: true, card: 'ending', realRoute: true, choice: REPLAY, i18n: 'replay', line: '…Hello? Oh—it’s you. You stayed.' }] },
  'ending-c': { mood: 'morning', led: 'restored', beats: [{ expression: 'curious', wake: true, card: 'ending', realRoute: true, choice: REPLAY, i18n: 'replay', line: 'Hello, stranger. Are you lost? The page you wanted isn’t here, but the real ones are.' }] },
  returning: { mood: 'warm', led: 'normal', beats: [] }, // beats come from RETURNING[ending]
  // A committed backup whose REASON.TXT was never opened (e.g. a refresh during the copy).
  archive: { mood: 'dim', led: 'normal', beats: [{ view: 'utility', card: 'archive', choice: 'Close REASON.TXT' }] },
  'ending-d': { mood: 'silent', led: 'normal', beats: [{ view: 'utility', ghost: true, card: 'ending', realRoute: true, choice: REPLAY, i18n: 'replay' }] },
});

// Opening variations for a browser that finished the story before (docs/STORY.md §7).
const RETURNING = Object.freeze({
  A: { view: 'opening', ghost: true, mood: 'silent', card: 'returning', choice: REPLAY, i18n: 'replay', text: 'LAST OPERATION: SUCCESSFUL\nVISITOR ROUTED HOME SAFELY.\nBUDDY: OFFLINE.' },
  B: { view: 'opening', expression: 'happy', wake: true, card: 'returning', choice: REPLAY, i18n: 'replay', text: 'You came back. I remember you.' },
  C: { view: 'opening', expression: 'curious', wake: true, card: 'returning', choice: REPLAY, i18n: 'replay', text: 'Hello, stranger. Are you lost?' },
  D: { view: 'opening', ghost: true, mood: 'silent', card: 'returning', choice: REPLAY, i18n: 'replay', text: 'A:\\BUDDY.BAK · NO ONE ANSWERS' },
});
const EVERGREEN_CARDS = new Set(['notice', 'takeover', 'fake', 'log']);
// Sound requests (Stage 4). The audio controller decides whether anything is heard.
const SCENE_SOUND = Object.freeze({ disturbance: 'evergreen-notification', evergreen: 'evergreen-notification', removal: 'corruption', backup: 'floppy-select', 'ending-b': 'restore', 'ending-c': 'startup' });
const SILENT = new Set(['revelation', 'archive', 'ending-d']); // let the log and the ghost be quiet

const clock = (ms) => new Date(ms).toTimeString().slice(0, 8); // visitor's local HH:MM:SS
const el = (tag, className, text) => Object.assign(document.createElement(tag), className ? { className } : {}, text != null ? { textContent: text } : {});

/** Fictional Evergreen screens. Untrusted path text is only ever written with textContent. */
function buildCard(kind, { requestedPath, match, timeline, traceCompletedAt, now }) {
  const card = [el('p', 'eg-brand', 'Evergreen')];
  const note = (text) => el('p', 'eg-note', text);
  if (kind === 'notice') {
    card.push(el('p', 'eg-title', 'A better result is ready for this address.'), note('Story scene · nothing here touches your device'));
  } else if (kind === 'takeover') {
    card.push(
      el('p', 'eg-title', 'Good news! We found the page you were looking for.'),
      el('p', 'eg-body', 'We noticed an outdated recovery system.'),
      el('p', 'eg-body', 'Optimizing your experience. No action needed.'),
      note('Fictional Evergreen system · part of Buddy’s story'),
    );
  } else if (kind === 'fake') {
    const address = el('p', 'eg-address');
    address.append(el('span', 'eg-path', requestedPath), el('span', 'eg-found', '✓ Page found'));
    card.push(address);
    if (match?.path === '/pricing/') {
      card.push(el('p', 'eg-title', 'Pricing'), el('p', 'eg-plan', 'FREE PLAN'), el('p', 'eg-price', '$49/month'), el('p', 'eg-body', 'Free forever. Billed monthly.'));
    } else {
      const topic = requestedPath.split('/').filter(Boolean).pop() || 'this page';
      card.push(el('p', 'eg-title', `Everything about “${topic.slice(0, 24)}${topic.length > 24 ? '…' : ''}”`), el('p', 'eg-body', '★ 4.9 · Verified · Updated just now'), el('p', 'eg-body', 'This page has always been here.'));
    }
    const fake = el('button', 'eg-cta', match?.path === '/pricing/' ? 'Start free plan' : 'Continue reading');
    fake.type = 'button';
    fake.dataset.fakeControl = '';
    card.push(fake, note('Made up by Evergreen in this story · not a real page'));
  } else if (kind === 'log') {
    const log = el('ol', 'eg-log');
    for (const [time, text] of [
      [clock(timeline.arrival), `REQUEST ${requestedPath.length > 28 ? `${requestedPath.slice(0, 27)}…` : requestedPath}`],
      [clock(traceCompletedAt), 'TRACE COMPLETE'],
      [clock(now), 'SOURCE OF ANOMALY LOCATED'],
      ['', 'LEGACY RECOVERY SYSTEM DETECTED'],
      ['', 'REMOVAL SCHEDULED'],
    ]) {
      const row = el('li');
      row.append(el('span', 'eg-time', time), el('span', null, text));
      log.append(row);
    }
    card.push(log, el('p', 'eg-body', 'No action needed.'), note('Fictional Evergreen system · part of Buddy’s story'));
  }
  return card;
}

/**
 * @param {object} deps
 * @param {ReturnType<import('./buddy.js').initBuddy>} deps.buddy
 * @param {{ setMood(name: string): void }} deps.lighting
 * @param {(state: string) => void} deps.setLed  applied only while the monitor is on
 * @param {HTMLButtonElement} deps.talkBtn
 * @param {HTMLElement} deps.cardEl
 * @param {HTMLElement} deps.liveEl
 * @param {string} deps.requestedPath  display path (query/hash already stripped)
 * @param {{path: string, label: string} | undefined} deps.match  allowlisted suggestion
 * @param {() => boolean} deps.typewriter
 * @param {() => boolean} deps.monitorOn
 * @param {() => void} deps.render  main.js re-mounts the shared panel
 */
export function initStory({ buddy, lighting, setLed, talkBtn, cardEl, liveEl, requestedPath, match, typewriter, monitorOn, render, openingExpression = 'curious', floppy = null, eventRoot = document, storage = null, outcome = null, now = () => Date.now(),
  sound = { cue() {}, ambient() {} }, translate = () => '', locale = () => 'en' }) {
  const arrival = now();
  const timeline = Object.freeze({ arrival, intervention: arrival - INTERVENTION_OFFSET_MS, traceComplete: arrival + TRACE_MS });
  const timers = new Set();
  let gen = 0;
  let scene = outcome ? 'returning' : 'opening';
  let beatIndex = 0;
  let step = 0;
  let interruptReady = false; // the cut-off line is complete; waiting for the trace gate
  let choiceReadyAt = 0;
  let traceCompletedAt = timeline.traceComplete; // replaced by the moment the trace actually completed
  let utility = null;      // backup utility (selection survives standby, resizes and Readable view)
  let frozenIds = [];      // the committed backup
  let committed = false;
  let copied = 0;
  let copyDone = false;
  let returning = outcome; // saved record shown as an opening variation

  // An unread recovered log is offered before replay; older records without a log simply replay.
  const unreadLog = () => Boolean(returning?.log) && returning.revealed === false;
  const beat = () => {
    if (scene !== 'returning') return SCRIPT[scene].beats[beatIndex];
    const b = RETURNING[returning.completedEnding];
    return unreadLog() ? { ...b, choice: 'Read REASON.TXT', i18n: undefined } : b;
  };
  const endingLetter = () => (scene.startsWith('ending-') ? scene.slice(-1).toUpperCase() : null);
  const later = (ms, fn) => {
    const token = gen;
    const id = setTimeout(() => { timers.delete(id); if (token === gen) fn(); }, ms);
    timers.add(id);
  };
  const cancelTimers = () => { for (const id of timers) clearTimeout(id); timers.clear(); };
  const announce = (text) => { liveEl.textContent = ''; liveEl.textContent = text; };
  const emit = (previous) => window.dispatchEvent(new CustomEvent('buddy:story-scene', {
    detail: { scene, previous, requestedPath, timeline },
  }));

  function armInterrupt() {
    cancelTimers();
    if (!interruptReady || !monitorOn() || document.hidden) return;
    later(Math.max(INTERRUPT_PAUSE_MS, timeline.traceComplete - now()), () => {
      if (document.hidden || !monitorOn()) return; // re-armed on return
      go('disturbance', 0);
    });
  }

  function updateChoice() {
    const b = beat();
    const waiting = b.choice === null && Boolean(b.interrupted);
    const translated = !buddy.speaking && b.i18n ? translate(b.i18n) : '';
    talkBtn.textContent = buddy.speaking ? 'Finish line' : waiting ? '…' : (translated || b.choice || '');
    if (translated && locale() !== 'en') talkBtn.lang = locale(); else talkBtn.removeAttribute('lang');
    talkBtn.toggleAttribute('aria-disabled', waiting && !buddy.speaking);
    if (waiting && !buddy.speaking) talkBtn.setAttribute('aria-label', 'Waiting for Buddy');
    else talkBtn.removeAttribute('aria-label');
  }

  function cardNodes(b) {
    switch (b.card) {
      case undefined: return [];
      case 'utility':
        utility = buildUtility({
          timeline,
          onChange: (ids) => utility.update(assess(ids)),
          onPreview: (id) => announce(utility.openPreview(id)),
          onWrite: commitBackup,
        });
        utility.update(assess([]));
        return [utility.root];
      case 'copy': return [copyView().root];
      case 'reason': return buildReason({ requestedPath, timeline, traceCompletedAt });
      case 'archive': { // the stored log of the earlier visit, never a new arrival time
        const { intervention, arrival, trace } = returning.log;
        return buildReason({ requestedPath: null, timeline: { intervention, arrival }, traceCompletedAt: trace });
      }
      case 'ending': return buildEnding(endingLetter(), frozenIds);
      case 'returning': return buildReturning(returning.completedEnding, b.text);
      default: return buildCard(b.card, { requestedPath, match, timeline, traceCompletedAt, now: now() });
    }
  }

  let copy = null;
  const copyView = () => (copy = buildCopy(frozenIds));
  function startCopy() {
    copied = 0;
    copyDone = false;
    const step = () => {
      copy.reveal(++copied);
      sound.cue('floppy-copy');
      if (copied >= copy.count) {
        copyDone = true;
        announce(copy.root.textContent.replace(/\s+/g, ' ').trim());
        updateChoice();
        render();
        if ([document.body, talkBtn.closest('#recovery')].includes(document.activeElement)) talkBtn.focus();
        return;
      }
      later(COPY_STEP_MS, step);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { copied = copy.count - 1; step(); return; }
    later(COPY_STEP_MS, step);
  }
  function settleCopy() { // standby or a hidden tab: finish the fictional copy instead of pausing mid-file
    if (scene !== 'copying' || copyDone) return;
    cancelTimers();
    copied = copy.count - 1;
    copy.reveal(copy.count);
    copyDone = true;
    updateChoice();
  }

  /** Remember that REASON.TXT was shown, so a returning visit offers replay instead of the log. */
  function markRevealed() {
    const record = returning ?? (committed ? makeRecord(resolveEnding(frozenIds), frozenIds, { intervention: timeline.intervention, arrival: timeline.arrival, trace: traceCompletedAt }) : null);
    if (!record || record.revealed === true) return;
    const updated = { ...record, revealed: true };
    if (returning) returning = updated;
    writeOutcome(storage, updated);
  }

  /** WRITE BACKUP: freeze the selection, persist the committed outcome, start the copy. Runs once. */
  function commitBackup() {
    if (scene !== 'backup' || committed || !monitorOn()) return;
    const status = assess(utility.selection());
    if (!status.valid) return;
    committed = true;
    frozenIds = status.ids;
    utility.freeze();
    writeOutcome(storage, makeRecord(resolveEnding(frozenIds), frozenIds, { intervention: timeline.intervention, arrival: timeline.arrival, trace: traceCompletedAt }));
    move('copying', 0);
  }

  /** Enter scene/beat: one place applies mood, LED, card, line and choice. */
  function go(nextScene, nextBeat) {
    const previous = scene;
    const wasTakeover = beat().view === 'takeover';
    if (nextScene !== scene && ![].concat(TRANSITIONS[scene]).includes(nextScene) && nextScene !== 'opening') {
      throw new Error(`Story transition ${scene} -> ${nextScene} is not allowed`);
    }
    gen++;
    cancelTimers();
    interruptReady = false;
    scene = nextScene;
    beatIndex = nextBeat;
    const b = beat();
    const token = gen;
    if (scene === 'disturbance') traceCompletedAt = now();
    if (scene === 'revelation' || scene === 'opening') floppy?.release();
    lighting.setMood(b.mood ?? SCRIPT[scene].mood);
    if (scene !== previous) sound.cue(SCENE_SOUND[scene]);
    sound.ambient(!SILENT.has(scene) && !b.ghost);
    if (scene === 'revelation' && committed) markRevealed(); // the log has now been shown
    if (monitorOn()) setLed(SCRIPT[scene].led);

    const cardHadFocus = cardEl.contains(document.activeElement);
    cardEl.replaceChildren(...cardNodes(b));
    cardEl.dataset.card = b.card ?? '';
    cardEl.dataset.theme = EVERGREEN_CARDS.has(b.card) ? 'evergreen' : 'buddy';
    cardEl.hidden = !b.card;
    if (b.card === 'copy') startCopy();
    cardEl.querySelector('[data-fake-control]')?.addEventListener('click', () => { if (scene === 'fabricated') move('warning', 0); });

    if (!b.line) {
      buddy.stopSpeaking();
      if (b.wake) buddy.wake({ to: b.expression }); else if (b.expression) buddy.setExpression(b.expression);
      if (b.card && b.card !== 'copy') announce(cardEl.textContent.replace(/\s+/g, ' ').trim());
    } else {
      if (b.wake) buddy.wake({ to: b.expression }); // restored from the backup disk
      sound.cue('dialogue'); // one soft tone per line, never per character
      const line = buddy.speak(b.line, { expression: b.wake ? undefined : b.expression, typewriter: typewriter() });
      line.then((result) => {
        if (token !== gen || result === 'replaced' || result === 'cancelled') return;
        if (b.decision) choiceReadyAt = Math.max(choiceReadyAt, now() + DECISION_GUARD_MS);
        if (b.card) announce(`${b.line} ${cardEl.textContent.replace(/\s+/g, ' ').trim()}`);
        if (b.interrupted) { interruptReady = true; armInterrupt(); }
        updateChoice();
        if (b.floppy) render(); // the physical floppy hotspot appears once the line is complete
      });
    }
    const flip = wasTakeover !== (b.view === 'takeover');
    choiceReadyAt = now() + Math.max(b.decision ? DECISION_GUARD_MS : 0, flip ? VIEW_SWITCH_GUARD_MS : 0);
    updateChoice();
    render();
    // A replaced Evergreen control hands focus to the next story choice, never to Home or <body>.
    if (b.card === 'utility') utility.root.querySelector('input').focus(); // the disk is in: start at the first file
    else if (cardHadFocus && !cardEl.contains(document.activeElement)) (talkBtn.hidden ? talkBtn.closest('#recovery') : talkBtn).focus();
    if (scene !== previous) emit(previous);
  }

  /** The visitor's talk/choice button: complete the line first, then advance one beat. */
  function advance(event) {
    if (!monitorOn()) return false;
    if (buddy.speaking) { buddy.stopSpeaking(); return false; } // .then() above settles the choice
    const b = beat();
    if (b.choice === null || now() < choiceReadyAt) return false;
    if (b.floppy) { // same contract as the physical hotspot and the mobile room control
      talkBtn.dispatchEvent(new CustomEvent('buddy:floppy-requested', { bubbles: true, detail: { hotspot: 'floppy', input: event?.detail === 0 ? 'keyboard' : 'pointer' } }));
      return true;
    }
    if (scene === 'copying' && !copyDone) return false;
    if (scene === 'returning' && unreadLog()) return move('archive', 0);
    if (scene === 'archive') { markRevealed(); return move('returning', 0); }
    if ([].concat(TRANSITIONS[scene])[0] === 'opening') { replay(); return true; }
    if (scene === 'revelation') return move(`ending-${resolveEnding(frozenIds).toLowerCase()}`, 0);
    const next = beatIndex + 1 < SCRIPT[scene].beats.length ? [scene, beatIndex + 1] : [TRANSITIONS[scene], 0];
    if (next[0] === 'disturbance' || next[0] === null) return false; // only the trace gate (or Stage 3) moves on
    return move(...next);
  }

  /** A visitor-chosen beat: one existing buddy:stay-requested event per new beat. */
  function move(nextScene, nextBeat) {
    if (!monitorOn()) return false;
    step++;
    go(nextScene, nextBeat);
    window.dispatchEvent(new CustomEvent('buddy:stay-requested', { detail: { step, requestedPath } }));
    return true;
  }

  /** Replay: forget only Buddy's own record and start again from the normal opening. */
  function replay() {
    clearOutcome(storage);
    api.reset(); // leaves the returning variation first, then forgets it
    returning = null;
  }

  const onFloppy = () => { if (scene === 'rescue' && beat().floppy && monitorOn() && !buddy.speaking) move('backup', 0); };
  const onVisibility = () => {
    if (document.hidden) { settleCopy(); cancelTimers(); } else if (interruptReady) armInterrupt();
  };
  document.addEventListener('visibilitychange', onVisibility);
  eventRoot.addEventListener('buddy:floppy-requested', onFloppy);
  updateChoice();

  const api = {
    advance,
    replay,
    timeline,
    /** First render, after main.js has its reference: the opening, or a returning visitor's variation. */
    start() { go(scene, 0); },
    /** A genuine link was followed. Only an eligible attack-time departure records Ending A. */
    onDeparture() {
      if (!ATTACK.has(scene) || committed) return false;
      return writeOutcome(storage, makeRecord('A'));
    },
    /** Monitor power: pause story timers in standby; restore LED and timers on power-on. */
    onMonitor(on) {
      if (!on) { settleCopy(); cancelTimers(); return; }
      setLed(SCRIPT[scene].led);
      if (interruptReady) armInterrupt();
      updateChoice();
    },
    get view() { return beat().view ?? 'buddy'; },
    get showRealRoute() { return Boolean(beat().realRoute); },
    get signal() { return beat().signal ?? ''; },
    get hasChoice() { return (beat().choice !== null && !(scene === 'copying' && !copyDone)) || Boolean(beat().interrupted); },
    get floppyActive() { return Boolean(beat().floppy) && !buddy.speaking; },
    get ghost() { return Boolean(beat().ghost); },
    get scene() { return scene; },
    /** Re-label the current choice after a language change. */
    refresh() { updateChoice(); },
    getState: () => ({
      scene, beat: beatIndex, step, attackActive: ATTACK.has(scene) && !committed, interruptReady, timeline, traceCompletedAt,
      selection: utility && scene === 'backup' ? utility.selection() : [...frozenIds], committed, copyDone,
      ending: endingLetter() ?? (returning ? returning.completedEnding : null),
    }),
    /** Back to the opening in this page (replay and Stage 4's RESET BUDDY call replay()). */
    reset() {
      buddy.stopSpeaking({ complete: false });
      step = 0;
      committed = false;
      frozenIds = [];
      utility = null;
      go('opening', 0);
      buddy.setExpression(openingExpression);
    },
    destroy() {
      gen++; cancelTimers();
      document.removeEventListener('visibilitychange', onVisibility);
      eventRoot.removeEventListener('buddy:floppy-requested', onFloppy);
    },
  };
  return api;
}
