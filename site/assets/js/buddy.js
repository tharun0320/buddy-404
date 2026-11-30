/**
 * Stage 1K — Buddy character controller (expressions, character animation, dialogue presentation,
 * lifecycle). Lighting, floppy and story each keep their own modules.
 *
 * Race fix (Stage 1K): the old controller let the opening wake timers (280 ms -> "waking",
 * 820 ms -> target) fire after a newer explicit setExpression(), overwriting it. Now every explicit
 * expression command bumps `exprToken`; every scheduled expression callback captures the token it was
 * created under and does nothing if it is stale, and superseded wake timers are cleared outright.
 * All timers live in one Set, so reset()/destroy() cancel everything deterministically.
 */
import { createDialogueRenderer } from './buddy-dialogue.js';

export const EXPRESSIONS = Object.freeze(['asleep', 'waking', 'neutral', 'curious', 'happy', 'worried', 'corrupted', 'relieved']);
const BLINKABLE = new Set(['neutral', 'curious', 'happy', 'worried']);
const WAKE_STEPS_MS = Object.freeze({ waking: 280, target: 820 });
const instances = new WeakMap();

/**
 * @param {Element} faceEl element carrying data-expression (new buddy-face.js SVG or the legacy 404 SVG)
 * @param {{ dialogueEl?: Element, liveEl?: Element, initialExpression?: string }} [options]
 */
export function initBuddy(faceEl, { dialogueEl = null, liveEl = null, initialExpression } = {}) {
  if (!faceEl) throw new TypeError('initBuddy needs the face element');
  if (instances.has(faceEl)) return instances.get(faceEl); // duplicate init returns the live instance

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => motionQuery.matches;
  const initial = EXPRESSIONS.includes(initialExpression) ? initialExpression : (faceEl.getAttribute('data-expression') || 'neutral');
  const initialText = dialogueEl ? dialogueEl.textContent : '';
  const timers = new Set();
  const wakeTimers = new Set();
  let exprToken = 0;
  let wakeTarget = null;
  let current = initial;
  let blinkTimer = 0;
  let glitchRestore = null;
  let destroyed = false;

  const later = (ms, fn, bucket) => {
    const id = setTimeout(() => { timers.delete(id); bucket?.delete(id); fn(); }, ms);
    timers.add(id); bucket?.add(id);
    return id;
  };
  const clearBucket = (bucket) => { for (const id of bucket) { clearTimeout(id); timers.delete(id); } bucket.clear(); };
  const apply = (name) => {
    current = name;
    faceEl.setAttribute('data-expression', name);
    faceEl.classList.remove('is-blinking');
  };
  const dialogue = dialogueEl ? createDialogueRenderer({ textEl: dialogueEl, liveEl, reducedMotion: reduced }) : null;

  function setExpression(name) {
    if (!EXPRESSIONS.includes(name)) throw new RangeError(`Unknown expression "${name}". Use one of: ${EXPRESSIONS.join(', ')}`);
    exprToken++; // any pending wake / glitch-restore callback is now stale
    clearBucket(wakeTimers);
    wakeTarget = null;
    glitchRestore = null;
    apply(name);
  }

  function scheduleBlink() {
    clearTimeout(blinkTimer); timers.delete(blinkTimer);
    if (destroyed || reduced() || document.hidden) return;
    blinkTimer = later(4200 + Math.floor(Math.random() * 2600), () => {
      if (BLINKABLE.has(current)) blink();
      scheduleBlink();
    });
  }

  /** One short blink (no-op under reduced motion or for closed-eye expressions). */
  function blink() {
    if (reduced() || !BLINKABLE.has(current)) return;
    faceEl.classList.add('is-blinking');
    later(140, () => faceEl.classList.remove('is-blinking'));
  }

  /** asleep -> waking -> target; a newer explicit expression cancels it. */
  function wake({ to = 'happy' } = {}) {
    if (!EXPRESSIONS.includes(to)) throw new RangeError(`Unknown expression "${to}"`);
    setExpression('asleep');
    const token = exprToken;
    if (reduced()) { setExpression(to); scheduleBlink(); return; }
    wakeTarget = to;
    later(WAKE_STEPS_MS.waking, () => { if (token === exprToken) apply('waking'); }, wakeTimers);
    later(WAKE_STEPS_MS.target, () => { if (token === exprToken) { setExpression(to); scheduleBlink(); } }, wakeTimers);
  }

  function sleep() { setExpression('asleep'); }

  /** Brief corruption that restores the previous expression unless something newer happened. */
  function glitch(ms = 900) {
    const back = glitchRestore ?? current;
    setExpression('corrupted');
    glitchRestore = back;
    const token = exprToken;
    later(reduced() ? 0 : ms, () => { if (token === exprToken) { apply(back); glitchRestore = null; } });
  }

  /** Show a dialogue line; mouth moves only while the line is being typed. */
  async function speak(text, { expression, typewriter = true, locale = 'en', onType = null, onDone = null } = {}) {
    if (!dialogue) return 'no-dialogue';
    if (expression) setExpression(expression);
    faceEl.classList.toggle('is-speaking', typewriter && !reduced());
    const result = await dialogue.show(text, { typewriter, locale, onType, onDone });
    if (result !== 'replaced') faceEl.classList.remove('is-speaking');
    return result;
  }
  function setDialogueText(text) {
    if (!dialogue) return;
    dialogue.replaceText(text);
    faceEl.classList.remove('is-speaking');
  }
  function stopSpeaking({ complete = true } = {}) {
    if (!dialogue) return;
    if (complete) dialogue.complete(); else dialogue.cancel();
    faceEl.classList.remove('is-speaking');
  }

  const onVisibility = () => { if (document.hidden) { clearTimeout(blinkTimer); timers.delete(blinkTimer); } else scheduleBlink(); };
  const onMotion = () => {
    if (reduced()) {
      if (wakeTarget !== null) setExpression(wakeTarget);
      clearTimeout(blinkTimer); timers.delete(blinkTimer);
      stopSpeaking();
    } else scheduleBlink();
  };
  document.addEventListener('visibilitychange', onVisibility);
  motionQuery.addEventListener?.('change', onMotion);

  const api = {
    EXPRESSIONS,
    setExpression,
    getExpression: () => current,
    wake,
    sleep,
    blink,
    glitch,
    speak,
    setDialogueText,
    stopSpeaking,
    get speaking() { return Boolean(dialogue?.typing); },
    /** Cancel every timer and line, restore the initial expression and dialogue text. */
    reset() {
      for (const id of timers) clearTimeout(id);
      timers.clear(); wakeTimers.clear();
      dialogue?.cancel();
      faceEl.classList.remove('is-speaking', 'is-blinking');
      if (dialogueEl) dialogueEl.textContent = initialText;
      setExpression(initial);
      scheduleBlink();
    },
    destroy() {
      destroyed = true;
      exprToken++;
      for (const id of timers) clearTimeout(id);
      timers.clear(); wakeTimers.clear();
      dialogue?.cancel();
      faceEl.classList.remove('is-speaking', 'is-blinking');
      document.removeEventListener('visibilitychange', onVisibility);
      motionQuery.removeEventListener?.('change', onMotion);
      instances.delete(faceEl);
    },
    /** test/debug aid: number of pending timers */
    get pendingTimers() { return timers.size; },
  };
  apply(initial);
  instances.set(faceEl, api);
  return api;
}
