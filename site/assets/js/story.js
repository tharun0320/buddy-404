// Stage 2 — Buddy's story: one authoritative narrative state, an explicit transition table and the
// only dialogue source. Buddy's face, lighting and the LED keep their own controllers; this module
// only calls them. Everything Evergreen "does" is a scripted local simulation: no network, no storage,
// no visitor data. Story-owned timers carry the generation token they were created under, so a
// timer from an older state can never overwrite a newer one.

export const TRACE_MS = 20_000;            // fictional trace completes 20 s after arrival
export const INTERVENTION_OFFSET_MS = 1000; // Buddy's intervention: 1 s before arrival (revealed in Stage 3)
export const INTERRUPT_PAUSE_MS = 1200;    // beat between Buddy's cut-off line and the disturbance
export const DECISION_GUARD_MS = 600;      // a held/repeated key cannot choose for the visitor
export const VIEW_SWITCH_GUARD_MS = 500;   // dark Buddy <-> light Evergreen glass: at most 2 flips per second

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
  'rescue-ready': null,
});
const ATTACK = new Set(['removal', 'confession', 'decision', 'rescue-ready']); // Ending A eligibility (Stage 3)

// view: buddy = face + line; takeover = Evergreen fills the glass. choice: the talk button label.
const SCRIPT = Object.freeze({
  opening: { mood: 'warm', led: 'normal', beats: [{ view: 'opening', choice: 'Stay with Buddy' }] },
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
    { expression: 'relieved', choice: null, line: 'You’d stay? …Okay. Then let’s try.' },
  ] },
});

const clock = (ms) => new Date(ms).toTimeString().slice(0, 8); // visitor's local HH:MM:SS
const el = (tag, className, text) => Object.assign(document.createElement(tag), className ? { className } : {}, text != null ? { textContent: text } : {});

/** Fictional Evergreen screens. Untrusted path text is only ever written with textContent. */
function buildCard(kind, { requestedPath, match, timeline, now }) {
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
      [clock(timeline.traceComplete), 'TRACE COMPLETE'],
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
export function initStory({ buddy, lighting, setLed, talkBtn, cardEl, liveEl, requestedPath, match, typewriter, monitorOn, render, openingExpression = 'curious', now = () => Date.now() }) {
  const arrival = now();
  const timeline = Object.freeze({ arrival, intervention: arrival - INTERVENTION_OFFSET_MS, traceComplete: arrival + TRACE_MS });
  const timers = new Set();
  let gen = 0;
  let scene = 'opening';
  let beatIndex = 0;
  let step = 0;
  let interruptReady = false; // the cut-off line is complete; waiting for the trace gate
  let choiceReadyAt = 0;

  const beat = () => SCRIPT[scene].beats[beatIndex];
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
    talkBtn.textContent = buddy.speaking ? 'Finish line' : waiting ? '…' : (b.choice ?? '');
    talkBtn.toggleAttribute('aria-disabled', waiting && !buddy.speaking);
    if (waiting && !buddy.speaking) talkBtn.setAttribute('aria-label', 'Waiting for Buddy');
    else talkBtn.removeAttribute('aria-label');
  }

  /** Enter scene/beat: one place applies mood, LED, card, line and choice. */
  function go(nextScene, nextBeat) {
    const previous = scene;
    const wasTakeover = beat().view === 'takeover';
    if (nextScene !== scene && TRANSITIONS[scene] !== nextScene && nextScene !== 'opening') {
      throw new Error(`Story transition ${scene} -> ${nextScene} is not allowed`);
    }
    gen++;
    cancelTimers();
    interruptReady = false;
    scene = nextScene;
    beatIndex = nextBeat;
    const b = beat();
    const token = gen;
    lighting.setMood(SCRIPT[scene].mood);
    if (monitorOn()) setLed(SCRIPT[scene].led);

    const cardHadFocus = cardEl.contains(document.activeElement);
    cardEl.replaceChildren(...(b.card ? buildCard(b.card, { requestedPath, match, timeline, now: now() }) : []));
    cardEl.dataset.card = b.card ?? '';
    cardEl.hidden = !b.card;
    cardEl.querySelector('[data-fake-control]')?.addEventListener('click', () => { if (scene === 'fabricated') move('warning', 0); });

    if (b.view === 'takeover') {
      buddy.stopSpeaking();
      if (b.expression) buddy.setExpression(b.expression);
      announce(cardEl.textContent.replace(/\s+/g, ' ').trim());
    } else if (b.line) {
      const line = buddy.speak(b.line, { expression: b.expression, typewriter: typewriter() });
      line.then((result) => {
        if (token !== gen || result === 'replaced' || result === 'cancelled') return;
        if (b.decision) choiceReadyAt = Math.max(choiceReadyAt, now() + DECISION_GUARD_MS);
        if (b.card) announce(`${b.line} ${cardEl.textContent.replace(/\s+/g, ' ').trim()}`);
        if (b.interrupted) { interruptReady = true; armInterrupt(); }
        updateChoice();
      });
    }
    const flip = wasTakeover !== (b.view === 'takeover');
    choiceReadyAt = now() + Math.max(b.decision ? DECISION_GUARD_MS : 0, flip ? VIEW_SWITCH_GUARD_MS : 0);
    updateChoice();
    render();
    // A replaced Evergreen control hands focus to the next story choice, never to Home or <body>.
    if (cardHadFocus && !cardEl.contains(document.activeElement)) (talkBtn.hidden ? talkBtn.closest('#recovery') : talkBtn).focus();
    if (scene !== previous) emit(previous);
  }

  /** The visitor's talk/choice button: complete the line first, then advance one beat. */
  function advance() {
    if (!monitorOn()) return false;
    if (buddy.speaking) { buddy.stopSpeaking(); return false; } // .then() above settles the choice
    const b = beat();
    if (b.choice === null || now() < choiceReadyAt) return false;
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

  const onVisibility = () => { if (document.hidden) cancelTimers(); else if (interruptReady) armInterrupt(); };
  document.addEventListener('visibilitychange', onVisibility);
  updateChoice();

  return {
    advance,
    timeline,
    /** Monitor power: pause story timers in standby; restore LED and timers on power-on. */
    onMonitor(on) {
      if (!on) { cancelTimers(); return; }
      setLed(SCRIPT[scene].led);
      if (interruptReady) armInterrupt();
      updateChoice();
    },
    get view() { return beat().view ?? 'buddy'; },
    get showRealRoute() { return Boolean(beat().realRoute); },
    get signal() { return beat().signal ?? ''; },
    get hasChoice() { return beat().choice !== null || Boolean(beat().interrupted); },
    get scene() { return scene; },
    getState: () => ({ scene, beat: beatIndex, step, attackActive: ATTACK.has(scene), interruptReady, timeline }),
    /** Back to the opening (Stage 3 replay/`?fresh=1` will call this). */
    reset() {
      buddy.stopSpeaking({ complete: false });
      step = 0;
      go('opening', 0);
      buddy.setExpression(openingExpression);
    },
    destroy() { gen++; cancelTimers(); document.removeEventListener('visibilitychange', onVisibility); },
  };
}
