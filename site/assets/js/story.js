// Buddy's story owns the screenplay and its progression. The room, face and audio keep their
// existing controllers. All actions are local and only the fictional outcome is persisted.
// A generation token prevents a callback from an old scene from changing a newer one.
import { assess, resolveEnding, makeRecord, writeOutcome, clearOutcome } from './backup.js';
import { buildMemory, DAMAGED_BLOCKS, buildUtility, buildCopy, buildReason, buildEnding, buildReturning } from './rescue-cards.js';
import { buildLineInspection } from './side-quests.js';
import { t as i18nT } from './i18n.js';

export const TRACE_MS = 20_000;            // 20 s of active time, plus the visitor’s acknowledgement
export const INTERVENTION_OFFSET_MS = 1000; // Buddy's intervention: 1 s before arrival (revealed in Stage 3)
export const DECISION_GUARD_MS = 600;      // a held/repeated key cannot choose for the visitor
export const VIEW_SWITCH_GUARD_MS = 500;   // dark Buddy <-> light Evergreen glass: at most 2 flips per second
export const COPY_STEP_MS = 450;           // fictional copy: one file per step (instant with reduced motion)

/** Allowed transitions. The rescue begins at `rescue-ready`. */
export const TRANSITIONS = Object.freeze({
  opening: 'conversation',
  conversation: 'disturbance', // only through the trace gate, never by a click
  disturbance: 'evergreen',
  evergreen: 'warning',
  warning: 'removal',
  removal: 'confession',
  confession: 'decision',
  decision: 'rescue-ready',
  'rescue-ready': ['connection', 'memory'],
  connection: 'memory',
  memory: 'rescue',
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
const ATTACK = new Set(['removal', 'confession', 'decision', 'rescue-ready', 'connection', 'memory', 'rescue', 'backup']);

// view: buddy = face + line; takeover = Evergreen fills the glass; utility = Buddy's DOS screens fill the glass.
// All visitor-facing text is resolved through shared translation keys in i18n.js.
const SCRIPT = Object.freeze({
  opening: { mood: 'warm', led: 'normal', beats: [{ id: '01', view: 'opening', choiceKey: 'stay' }] },
  conversation: { mood: 'warm', led: 'normal', beats: [
    { id: '02', expression: 'curious', afterExpression: 'happy', choiceKey: 's02Choice', lineKey: 's02Line' },
    { id: '03', expression: 'happy', choiceKey: 's03Choice', lineKey: 's03Line' },
    { id: '04', expression: 'neutral', choiceKey: 's04Choice', traceGate: true, lineKey: 's04Line' },
  ] },
  disturbance: { mood: 'dim', led: 'standby', beats: [
    { id: '05', expression: 'worried', card: 'notice', choiceKey: 's05Choice', lineKey: 's05Line' },
  ] },
  evergreen: { mood: 'sterile', led: 'normal', beats: [
    { id: '06', view: 'takeover', card: 'fake', realRoute: true, choiceKey: 's06Choice' },
  ] },
  warning: { mood: 'dim', led: 'standby', beats: [
    { id: '07', expression: 'worried', choiceKey: 's07Choice', lineKey: 's07OtherLine', pricingLineKey: 's07PricingLine' },
  ] },
  removal: { mood: 'sterile', led: 'error', beats: [
    { id: '08', view: 'takeover', card: 'log', choiceKey: 's08Choice' },
  ] },
  confession: { mood: 'dim', led: 'error', beats: [
    { id: '09', expression: 'corrupted', signal: 'weak', choiceKey: 's09Choice', lineKey: 's09Line' },
  ] },
  decision: { mood: 'dim', led: 'error', beats: [
    { id: '10', expression: 'worried', choiceKey: 's10Choice', decision: true, lineKey: 's10Line' },
  ] },
  'rescue-ready': { mood: 'dim', led: 'error', beats: [
    { id: '11', expression: 'worried', afterExpression: 'relieved', telephone: true, choiceKey: 's11Choice', skipKey: 's11Skip', lineKey: 's11Line' },
  ] },
  connection: { mood: 'dim', led: 'error', beats: [
    { id: '12', view: 'utility', card: 'line', choiceKey: 's12ChoiceDisconnect', skipKey: 's12Skip', replyKey: 's12Reply' },
  ] },
  memory: { mood: 'dim', led: 'error', beats: [
    { id: '13', view: 'utility', card: 'memory', choiceKey: null, skipKey: 's13Skip', lineKey: 's13Line', replyKey: 's13Reply' },
  ] },
  rescue: { mood: 'dim', led: 'error', beats: [
    { id: '14', expression: 'neutral', choiceKey: 's14Choice', floppy: true, lineKey: 's14Line' },
  ] },
  backup: { mood: 'dim', led: 'error', beats: [{ id: '15', view: 'utility', card: 'utility', choiceKey: null }] },
  copying: { mood: 'dim', led: 'standby', beats: [{ id: '15', view: 'utility', card: 'copy', choiceKey: 'bkOpenReason' }] },
  revelation: { mood: 'dim', led: 'standby', beats: [{ id: '16', view: 'utility', card: 'reason', choiceKey: 'reasonClose' }] },
  'ending-b': { mood: 'morning', led: 'restored', beats: [{ id: '17B', expression: 'relieved', afterExpression: 'happy', wake: true, card: 'ending', realRoute: true, choiceKey: 'replay', lineKey: 'endBLine' }] },
  'ending-c': { mood: 'morning', led: 'restored', beats: [{ id: '17C', expression: 'happy', wake: true, card: 'ending', realRoute: true, choiceKey: 'replay', lineKey: 'endCLine' }] },
  returning: { mood: 'warm', led: 'normal', beats: [] }, // beats come from RETURNING[ending]
  // A committed backup whose REASON.TXT was never opened (e.g. a refresh during the copy).
  archive: { mood: 'dim', led: 'normal', beats: [{ id: '16', view: 'utility', card: 'archive', choiceKey: 'reasonClose' }] },
  'ending-d': { mood: 'silent', led: 'normal', beats: [{ id: '17D', view: 'utility', ghost: true, card: 'ending', realRoute: true, choiceKey: 'replay' }] },
});

// Opening variations for a browser that finished the story before (docs/STORY.md §7).
const RETURNING = Object.freeze({
  A: { id: '17A', view: 'utility', ghost: true, mood: 'dim', card: 'returning', realRoute: true, choiceKey: 'replay', textKey: 'endAText' },
  B: { id: '17B', expression: 'happy', wake: true, mood: 'morning', led: 'restored', card: 'returning', realRoute: true, choiceKey: 'replay', lineKey: 'endBReturn' },
  C: { id: '17C', expression: 'happy', wake: true, mood: 'morning', led: 'restored', card: 'returning', realRoute: true, choiceKey: 'replay', lineKey: 'endCLine' },
  D: { id: '17D', view: 'utility', ghost: true, mood: 'silent', card: 'returning', realRoute: true, choiceKey: 'replay' },
});
const EVERGREEN_CARDS = new Set(['notice', 'fake', 'log']);
// Sound requests (Stage 4 / 5.3). The audio controller decides whether anything is heard.
const SCENE_SOUND = Object.freeze({
  disturbance: ['evergreen-notification', 'crt-static'],
  evergreen: ['evergreen-notification'],
  removal: ['corruption'],
  connection: ['telephone-pickup'],
  backup: ['floppy-select'],
  'ending-b': ['restore'],
  'ending-c': ['startup'],
});
const SCENE_PRELOAD = Object.freeze({
  conversation: ['crt-static'],
  'rescue-ready': ['telephone-pickup', 'telephone-disconnect'],
  rescue: ['floppy-select', 'floppy-write', 'floppy-done'],
});
const SILENT = new Set(['revelation', 'archive', 'ending-d']); // let the log and the ghost be quiet

const el = (tag, className, text) => Object.assign(document.createElement(tag), className ? { className } : {}, text != null ? { textContent: text } : {});

/** Detect pricing-like missing paths so Evergreen's fictional "$49/month FREE PLAN" joke stays intact without linking to deleted routes. */
function isPricingPath(path) {
  return /(?:^|\/)(?:pric\w*|plans?|cost|billing)(?:\/|\.html?)?$/i.test(String(path || ''));
}

function buildCard(kind, pricingScene, tr) {
  const p = (className, text) => el('p', className, text);
  const simulation = () => p('eg-note', tr('s06SimNote'));
  if (kind === 'notice') return [p('eg-title', tr('s05Notice'))];
  if (kind === 'fake') return [
    p('eg-brand', tr('s06Brand')),
    p('eg-body', tr('s06Subtitle')),
    p('eg-title', tr('s06Title')),
    p('eg-body', tr('s06Body')),
    ...(pricingScene
      ? [p('eg-plan', tr('s06FreePlan')), p('eg-price', tr('s06FreePrice')), p('eg-body', tr('s06FreeTagline'))]
      : [p('eg-body', tr('s06OtherRecovered')), p('eg-body', tr('s06OtherSource')), p('eg-body', tr('s06OtherConfidence'))]),
    simulation(),
  ];
  if (kind === 'log') return [
    p('eg-brand', tr('s08Brand')),
    p('eg-title', tr('s08Title')),
    p('eg-system', tr('s08System')),
    p('eg-system', tr('s08Issue')),
    p('eg-system', tr('s08Action')),
    p('eg-body', tr('s08Thanks')),
    simulation(),
  ];
  return [];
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
 * @param {boolean} deps.isHome  the HTTP 200 story demo
 * @param {() => boolean} deps.typewriter
 * @param {() => boolean} deps.monitorOn
 * @param {() => void} deps.render  main.js re-mounts the shared panel
 */
export function initStory({ buddy, lighting, setLed, talkBtn, cardEl, liveEl, requestedPath, isHome = false, typewriter, monitorOn, render, openingExpression = 'curious', floppy = null, eventRoot = document, storage = null, outcome = null, now = () => Date.now(),
  sound = { cue() {}, ambient() {} }, translate = (key, vars) => i18nT(key, 'en', vars), locale = () => 'en' }) {
  const tr = (key, vars) => (key ? translate(key, vars) : '');
  const pricingScene = isHome || isPricingPath(requestedPath);
  const arrival = now();
  const timeline = Object.freeze({ arrival, intervention: arrival - INTERVENTION_OFFSET_MS, traceComplete: arrival + TRACE_MS });
  const timers = new Set();
  let gen = 0;
  let scene = outcome ? 'returning' : 'opening';
  let beatIndex = 0;
  let step = 0;
  let interruptReady = false; // the visitor acknowledged Screen 04
  let activeSince = document.hidden ? null : arrival;
  let activeElapsed = 0;
  let choiceReadyAt = 0;
  let traceCompletedAt = timeline.traceComplete; // replaced by the moment the trace actually completed
  let lineView;
  let memoryView;
  let lineDisconnected = false;
  const repaired = new Set();
  let utility = null;      // backup utility (selection survives standby, resizes, Readable view and language switches)
  let frozenIds = [];      // the committed backup
  let committed = false;
  let copied = 0;
  let copyDone = false;
  let returning = outcome; // saved record shown as an opening variation

  // An unread recovered log is offered before replay; older records without a log simply replay.
  const unreadLog = () => Boolean(returning?.log) && returning.revealed === false;
  const resolveBeat = (entry) => ({
    ...entry,
    choice: entry.choiceKey ? tr(entry.choiceKey) : null,
    skip: entry.skipKey ? tr(entry.skipKey) : undefined,
    line: entry.lineKey ? tr(entry.lineKey) : undefined,
    text: entry.textKey ? tr(entry.textKey) : undefined,
  });
  const beat = () => {
    if (scene !== 'returning') {
      const entry = SCRIPT[scene].beats[beatIndex];
      if (scene === 'connection' && lineDisconnected) {
        return resolveBeat({ ...entry, lineKey: entry.replyKey, choiceKey: 's12ChoiceNext' });
      }
      if (scene === 'memory' && repaired.size === DAMAGED_BLOCKS.length) {
        return resolveBeat({ ...entry, lineKey: entry.replyKey, choiceKey: 's13ChoiceNext', skipKey: undefined });
      }
      if (entry.pricingLineKey && pricingScene) {
        return resolveBeat({ ...entry, lineKey: entry.pricingLineKey });
      }
      return resolveBeat(entry);
    }
    const b = RETURNING[returning.completedEnding];
    return resolveBeat(unreadLog() ? { ...b, choiceKey: 'reasonRead' } : b);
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

  const traceRemaining = () => Math.max(0, TRACE_MS - activeElapsed - (activeSince === null ? 0 : now() - activeSince));
  function syncTraceClock() {
    if (!document.hidden && monitorOn()) {
      activeSince ??= now();
    } else if (activeSince !== null) {
      activeElapsed += now() - activeSince;
      activeSince = null;
    }
  }
  function armInterrupt() {
    cancelTimers();
    syncTraceClock();
    if (!interruptReady || activeSince === null) return;
    const remaining = traceRemaining();
    if (remaining === 0) { go('disturbance', 0); return; }
    later(remaining, () => { if (!document.hidden && monitorOn()) go('disturbance', 0); });
  }

  function updateChoice() {
    const b = beat();
    const waiting = interruptReady;
    talkBtn.textContent = buddy.speaking ? tr('finishLine') : waiting ? tr('checkingConnection') : (b.choice || '');
    if (locale() !== 'en') talkBtn.lang = locale(); else talkBtn.removeAttribute('lang');
    if (waiting && !buddy.speaking) talkBtn.setAttribute('aria-disabled', 'true');
    else talkBtn.removeAttribute('aria-disabled');
  }

  function cardNodes(b) {
    switch (b.card) {
      case undefined: return [];
      case 'line':
        lineView = buildLineInspection(tr);
        lineView.update(lineDisconnected);
        return [lineView.root];
      case 'memory':
        memoryView = buildMemory(repairBlock, tr);
        memoryView.update(repaired);
        return [memoryView.root];
      case 'utility':
        utility = buildUtility({
          timeline,
          translate: tr,
          onChange: (ids) => utility.update(assess(ids)),
          onPreview: (id) => announce(utility.openPreview(id)),
          onWrite: commitBackup,
        });
        utility.update(assess([]));
        return [utility.root];
      case 'copy': return [copyView().root];
      case 'reason': return buildReason({ timeline, traceCompletedAt }, tr);
      case 'archive': { // the stored log of the earlier visit, never a new arrival time
        const { intervention, arrival, trace } = returning.log;
        return buildReason({ timeline: { intervention, arrival }, traceCompletedAt: trace }, tr);
      }
      case 'ending': return buildEnding(endingLetter(), frozenIds, tr);
      case 'returning': return buildReturning(returning.completedEnding, returning.selectedMemoryIds, b.text, tr);
      default: return buildCard(b.card, pricingScene, tr);
    }
  }

  let copy = null;
  const copyView = () => (copy = buildCopy(frozenIds, tr));
  function startCopy() {
    copied = 0;
    copyDone = false;
    const step = () => {
      copy.reveal(++copied);
      if (copied >= copy.count) {
        copyDone = true;
        sound.cue('floppy-done');
        announce(copy.root.textContent.replace(/\s+/g, ' ').trim());
        updateChoice();
        render();
        if ([document.body, talkBtn.closest('#recovery')].includes(document.activeElement)) talkBtn.focus();
        return;
      }
      sound.cue('floppy-copy');
      later(COPY_STEP_MS, step);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { copied = copy.count - 1; step(); return; }
    sound.cue('floppy-copy');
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

  function speakBeat(b) {
    const token = gen;
    if (b.wake) buddy.wake({ to: b.expression });
    buddy.speak(b.line, {
      expression: b.wake ? undefined : b.expression,
      typewriter: typewriter(),
      locale: locale(),
      onType: (ch) => sound.typeCluster?.(ch),
      onDone: () => sound.stopTyping?.(),
    }).then((result) => {
      if (token !== gen || result === 'replaced' || result === 'cancelled') return;
      // Completing a line with the button must not immediately accept a repeated activation.
      if (b.decision && result === 'completed') choiceReadyAt = Math.max(choiceReadyAt, now() + DECISION_GUARD_MS);
      if (b.afterExpression && monitorOn()) buddy.setExpression(b.afterExpression);
      updateChoice();
      if (b.floppy || b.telephone) render();
    });
  }

  function repairBlock(index) {
    if (scene !== 'memory' || !monitorOn() || !DAMAGED_BLOCKS.includes(index) || repaired.has(index)) return;
    if (buddy.speaking) buddy.stopSpeaking();
    repaired.add(index);
    memoryView.update(repaired);
    if (repaired.size === DAMAGED_BLOCKS.length) {
      sound.cue('memory-complete');
      speakBeat(beat());
      updateChoice();
      render();
    } else {
      sound.cue('memory-repair');
    }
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
    if (scene === 'disturbance') traceCompletedAt = now();
    if (scene === 'revelation' || scene === 'opening') floppy?.release();
    lighting.setMood(b.mood ?? SCRIPT[scene].mood);
    const silent = SILENT.has(scene) || Boolean(b.ghost);
    const ambientLevel = b.view === 'takeover' ? 0.25 : b.signal === 'weak' ? 0.35 : 1;
    if (scene !== previous) sound.stopTransient?.();
    sound.ambient(!silent, ambientLevel, silent);
    if (scene !== previous && SCENE_PRELOAD[scene]) sound.preload?.(SCENE_PRELOAD[scene]);
    if (scene !== previous && SCENE_SOUND[scene]) {
      for (const cueName of SCENE_SOUND[scene]) sound.cue(cueName);
    }
    if (scene === 'revelation' && committed) markRevealed(); // the log has now been shown
    if (monitorOn()) setLed(b.led ?? SCRIPT[scene].led);

    const cardHadFocus = cardEl.contains(document.activeElement);
    cardEl.replaceChildren(...cardNodes(b));
    cardEl.dataset.card = b.card ?? '';
    cardEl.dataset.theme = EVERGREEN_CARDS.has(b.card) ? 'evergreen' : 'buddy';
    cardEl.hidden = !b.card;
    if (b.card === 'copy') startCopy();

    if (!b.line) {
      buddy.stopSpeaking();
      if (b.wake) buddy.wake({ to: b.expression }); else if (b.expression) buddy.setExpression(b.expression);
      if (b.card && b.card !== 'copy') announce(cardEl.textContent.replace(/\s+/g, ' ').trim());
    } else speakBeat(b);
    const flip = wasTakeover !== (b.view === 'takeover');
    choiceReadyAt = now() + Math.max(b.decision ? DECISION_GUARD_MS : 0, flip ? VIEW_SWITCH_GUARD_MS : 0);
    updateChoice();
    render();
    // A replaced Evergreen control hands focus to the next story choice, never to Home or <body>.
    if (b.card === 'utility') utility.root.querySelector('input').focus(); // the disk is in: start at the first file
    else if (cardHadFocus && !cardEl.contains(document.activeElement)) (talkBtn.hidden ? talkBtn.closest('#recovery') : talkBtn).focus();
    if (scene !== previous) emit(previous);
  }

  /** Live language switch: update visible localized copy in-place without resetting or advancing state. */
  function refresh() {
    const b = beat();
    if (b.line) buddy.setDialogueText(b.line);
    switch (b.card) {
      case 'line': lineView?.localize(tr); break;
      case 'memory': memoryView?.localize(tr); break;
      case 'utility': utility?.localize(tr); break;
      case 'copy': copy?.localize(tr); break;
      case undefined: break;
      default: cardEl.replaceChildren(...cardNodes(b)); break;
    }
    updateChoice();
  }

  /** The visitor's talk/choice button: complete the line first, then advance one beat. */
  function advance(event) {
    if (!monitorOn()) return false;
    if (buddy.speaking) { buddy.stopSpeaking(); return false; } // .then() above settles the choice
    const b = beat();
    if (interruptReady || b.choice === null || now() < choiceReadyAt) return false;
    if (b.traceGate) {
      interruptReady = true;
      updateChoice();
      if (traceRemaining() > 0) announce(tr('checkingConnection'));
      armInterrupt();
      return true;
    }
    if (b.telephone) {
      talkBtn.dispatchEvent(new CustomEvent('buddy:connection-requested', { bubbles: true, detail: { hotspot: 'telephone', input: event?.detail === 0 ? 'keyboard' : 'pointer' } }));
      return true;
    }
    if (scene === 'connection' && !lineDisconnected) {
      lineDisconnected = true;
      lineView.update(true);
      sound.cue('telephone-disconnect');
      speakBeat(beat());
      updateChoice();
      render();
      return true;
    }
    if (b.floppy) { // same contract as the physical hotspot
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
    sound.mute?.();
    api.reset(); // leaves the returning variation first, then forgets it
    returning = null;
  }

  const onConnection = () => {
    if (!api.connectionActive || !monitorOn()) return;
    move('connection', 0);
    talkBtn.focus();
  };
  const onFloppy = () => { if (scene === 'rescue' && beat().floppy && monitorOn() && !buddy.speaking) move('backup', 0); };
  const onVisibility = () => {
    syncTraceClock();
    if (document.hidden) { settleCopy(); cancelTimers(); } else if (interruptReady) armInterrupt();
  };
  document.addEventListener('visibilitychange', onVisibility);
  eventRoot.addEventListener('buddy:connection-requested', onConnection);
  eventRoot.addEventListener('buddy:floppy-requested', onFloppy);
  updateChoice();

  const api = {
    advance,
    skip() {
      if (!monitorOn() || !beat().skip) return false;
      if (buddy.speaking) { buddy.stopSpeaking(); return false; }
      return move(scene === 'memory' ? 'rescue' : 'memory', 0);
    },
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
      syncTraceClock();
      if (!on) { settleCopy(); cancelTimers(); return; }
      setLed(beat().led ?? SCRIPT[scene].led);
      if (interruptReady) armInterrupt();
      updateChoice();
    },
    get view() { return beat().view ?? 'buddy'; },
    get showRealRoute() { return Boolean(beat().realRoute); },
    get signal() { return beat().signal ?? ''; },
    get hasChoice() { return beat().choice !== null && !(scene === 'copying' && !copyDone); },
    get hasDialogue() { return Boolean(beat().line); },
    get skipLabel() { return beat().skip; },
    get connectionActive() { return Boolean(beat().telephone) && !buddy.speaking; },
    get floppyActive() { return Boolean(beat().floppy) && !buddy.speaking; },
    get ghost() { return Boolean(beat().ghost); },
    get scene() { return scene; },
    get screen() { return beat().id; },
    /** Re-localize active dialogue, card, and choices after a language change without resetting progress. */
    refresh,
    getState: () => ({
      scene, screen: beat().id, beat: beatIndex, step, traceRemaining: traceRemaining(), attackActive: ATTACK.has(scene) && !committed, interruptReady, timeline, traceCompletedAt,
      lineDisconnected, repairedCount: repaired.size,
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
      lineDisconnected = false;
      repaired.clear();
      go('opening', 0);
      buddy.setExpression(openingExpression);
    },
    destroy() {
      gen++; cancelTimers();
      document.removeEventListener('visibilitychange', onVisibility);
      eventRoot.removeEventListener('buddy:connection-requested', onConnection);
      eventRoot.removeEventListener('buddy:floppy-requested', onFloppy);
    },
  };
  return api;
}
