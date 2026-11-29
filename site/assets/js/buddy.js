/**
 * Stage 1 Buddy Character Expression & Room Atmosphere Controller.
 *
 * Manages Buddy's 8 reusable phosphor facial expressions, restrained
 * autonomous blinking (disabled under prefers-reduced-motion), room
 * lighting hooks (ready for Stage 2-3 mood transitions), and Stage 1's
 * introductory "Stay and talk to Buddy" exchange.
 */

export const EXPRESSIONS = Object.freeze([
  'asleep',
  'waking',
  'neutral',
  'curious',
  'happy',
  'worried',
  'corrupted',
  'relieved',
]);

const STAGE1_TALK_BEATS = Object.freeze([
  {
    expression: 'happy',
    dialogue:
      'You stayed? Nobody ever stays on a 404 anymore. The pages people wrote on Evergreen are still real—stick to those.',
    whisper: 'BUDDY-95 · Standing watch beneath Evergreen since 1995.',
    buttonLabel: 'Ask about this room',
  },
  {
    expression: 'curious',
    dialogue:
      'Everything down here still works the honest way. That 3.5-inch drive, the desk lamp, the 28.8k modem—all of it remembers what the web used to feel like.',
    whisper: 'Try clicking the desk lamp, floppy disks, clock, or modem.',
    buttonLabel: 'Say hello again',
  },
  {
    expression: 'relieved',
    dialogue:
      'Thanks for stopping by, friend. Whenever you’re ready, the real Evergreen pages are right there whenever you need them.',
    whisper: 'BUDDY-95 · Ready whenever you want to return home.',
    buttonLabel: 'Stay and talk to Buddy',
  },
]);

export function createBuddyController({
  roomEl,
  faceEl,
  dialogueEl,
  whisperEl,
  talkButtonEl,
  lampButtonEl,
  faceButtonEl,
  propButtons = [],
  requestedPath = '/',
} = {}) {
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentExpression = 'neutral';
  let blinkTimerId = null;
  let wakeTimers = [];
  let talkStep = 0;
  let lampOn = true;

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function clearWakeTimers() {
    for (const id of wakeTimers) {
      window.clearTimeout(id);
    }
    wakeTimers = [];
  }

  function setExpression(name) {
    if (!faceEl || !EXPRESSIONS.includes(name)) return;
    currentExpression = name;
    faceEl.setAttribute('data-expression', name);
    faceEl.classList.remove('is-blinking');
  }

  function setLighting(mode) {
    if (!roomEl) return;
    roomEl.setAttribute('data-lighting', mode);
  }

  function setWhisper(text) {
    if (!whisperEl || typeof text !== 'string') return;
    whisperEl.textContent = text;
  }

  function scheduleBlink() {
    if (blinkTimerId !== null) {
      window.clearTimeout(blinkTimerId);
      blinkTimerId = null;
    }

    if (prefersReducedMotion() || !faceEl) {
      return;
    }

    const delayMs = 4200 + Math.floor(Math.random() * 2400);
    blinkTimerId = window.setTimeout(() => {
      if (
        !prefersReducedMotion() &&
        (currentExpression === 'neutral' ||
          currentExpression === 'curious' ||
          currentExpression === 'happy')
      ) {
        faceEl.classList.add('is-blinking');
        window.setTimeout(() => {
          faceEl.classList.remove('is-blinking');
          scheduleBlink();
        }, 145);
      } else {
        scheduleBlink();
      }
    }, delayMs);
  }

  function runOpeningWake(hasRouteMatch) {
    clearWakeTimers();
    const targetExpr = hasRouteMatch ? 'happy' : 'curious';

    if (prefersReducedMotion()) {
      setExpression(targetExpr);
      return;
    }

    setExpression('asleep');
    wakeTimers.push(
      window.setTimeout(() => {
        setExpression('waking');
      }, 280)
    );
    wakeTimers.push(
      window.setTimeout(() => {
        setExpression(targetExpr);
        scheduleBlink();
      }, 820)
    );
  }

  function handleTalkClick() {
    clearWakeTimers();
    const beat = STAGE1_TALK_BEATS[talkStep % STAGE1_TALK_BEATS.length];
    talkStep += 1;

    setExpression(beat.expression);
    if (dialogueEl) {
      dialogueEl.textContent = beat.dialogue;
    }
    setWhisper(beat.whisper);
    if (talkButtonEl) {
      talkButtonEl.textContent = beat.buttonLabel;
      talkButtonEl.setAttribute('aria-expanded', 'true');
    }

    // Documented Stage 2 continuation hook (zero Stage 2 attack logic in Stage 1).
    window.dispatchEvent(
      new CustomEvent('buddy:stay-requested', {
        detail: {
          step: talkStep,
          requestedPath,
        },
      })
    );
  }

  function handleLampToggle() {
    lampOn = !lampOn;
    setLighting(lampOn ? 'warm' : 'dim');
    if (lampButtonEl) {
      lampButtonEl.setAttribute('aria-pressed', String(lampOn));
    }
    setWhisper(
      lampOn
        ? 'Desk lamp switched on — warm tungsten light fills the desk.'
        : 'Desk lamp dimmed — only Buddy’s green phosphor lights the room.'
    );
  }

  function handleFaceTap() {
    clearWakeTimers();
    const next = currentExpression === 'happy' ? 'curious' : 'happy';
    setExpression(next);
    setWhisper(
      next === 'happy'
        ? 'Buddy’s CRT hums warmly. Glass feels slightly static-charged.'
        : 'Buddy peers closer at the address bar.'
    );
  }

  if (talkButtonEl) {
    talkButtonEl.addEventListener('click', handleTalkClick);
  }

  if (lampButtonEl) {
    lampButtonEl.addEventListener('click', handleLampToggle);
  }

  if (faceButtonEl) {
    faceButtonEl.addEventListener('click', handleFaceTap);
  }

  for (const propBtn of propButtons) {
    propBtn.addEventListener('click', () => {
      const note = propBtn.getAttribute('data-inspect-note');
      const expr = propBtn.getAttribute('data-inspect-expression');
      if (note) setWhisper(note);
      if (expr && EXPRESSIONS.includes(expr)) {
        clearWakeTimers();
        setExpression(expr);
      }
    });
  }

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', () => {
      if (prefersReducedMotion()) {
        clearWakeTimers();
        if (blinkTimerId !== null) {
          window.clearTimeout(blinkTimerId);
          blinkTimerId = null;
        }
        if (currentExpression === 'asleep' || currentExpression === 'waking') {
          setExpression('neutral');
        }
      } else {
        scheduleBlink();
      }
    });
  }

  return {
    EXPRESSIONS,
    setExpression,
    setLighting,
    setWhisper,
    runOpeningWake,
    getExpression: () => currentExpression,
  };
}
