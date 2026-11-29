// Stage 1H — physical lift/return of the "Buddy v0.1" floppy.
// Listens for buddy:floppy-requested (dispatched by room-hotspots.js) on the stage and drives
// stage.dataset.floppyState; hotspots.css turns each state into layers and motion.
//
//   resting ──activate──▶ lifting ──timer──▶ selected ──activate / release()──▶ returning ──timer──▶ resting
//
// Activations while lifting/returning are ignored (rapid clicks cannot corrupt state).
// release() also cancels a lift in progress. Timers, not transitionend, settle each state, so the
// room always recovers to "resting" (pixel-identical artwork) even if no animation runs.
// Under prefers-reduced-motion the states switch immediately.
const SETTLE_MS = 300; // CSS motion is 260ms; small buffer so the layers hide after the disk lands

export function initFloppy(stage, { settleMs = SETTLE_MS, eventRoot = stage } = {}) {
  let timer = 0;
  const state = () => stage.dataset.floppyState;
  const set = (s) => { stage.dataset.floppyState = s; };
  const settle = (next) => {
    clearTimeout(timer);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return set(next);
    timer = setTimeout(() => set(next), settleMs);
  };
  const lift = () => { if (state() !== 'resting') return; set('lifting'); settle('selected'); };
  const release = () => { if (state() !== 'lifting' && state() !== 'selected') return; set('returning'); settle('resting'); };
  const onRequest = () => { if (state() === 'resting') lift(); else if (state() === 'selected') release(); };

  set('resting');
  eventRoot.addEventListener('buddy:floppy-requested', onRequest); // eventRoot: where the floppy hotspot lives
  return {
    lift,
    release,
    get state() { return state(); },
    destroy() { clearTimeout(timer); eventRoot.removeEventListener('buddy:floppy-requested', onRequest); set('resting'); },
  };
}
