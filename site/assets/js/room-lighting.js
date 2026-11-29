// Stage 1I — room lighting controller.
// Two separate inputs decide the visible preset (.crt-stage[data-lighting]):
//   mood  — narrative preset owned by the future story controller (warm|dim|sterile|morning|silent)
//   lamp  — the visitor's desk-lamp preference (on/off), toggled by buddy:lamp-requested
// Priority: a non-warm mood always wins; the lamp only changes what you see while the mood is "warm"
// (lamp off => "dim"). The lamp preference is remembered across moods. reset() => warm + lamp on.
// No timers: CSS transitions retarget themselves. The only async step is one load/rAF callback that
// enables those transitions; destroy() cancels it.
export const MOODS = Object.freeze(['warm', 'dim', 'sterile', 'morning', 'silent']);
const LAMP_COOLDOWN_MS = 500; // <= 2 visitor toggles per second: no flash sequence (photosensitivity)

export function initRoomLighting(stage, { lampButton = null, eventRoot = stage, now = () => performance.now() } = {}) {
  let mood = 'warm';
  let lamp = true;
  let lastToggle = -Infinity;
  const lampButtons = [lampButton].flat().filter(Boolean); // physical hotspot and/or the mobile control

  const render = () => {
    stage.dataset.mood = mood;
    stage.dataset.lamp = lamp ? 'on' : 'off';
    stage.dataset.lighting = mood === 'warm' && !lamp ? 'dim' : mood;
    for (const b of lampButtons) b.setAttribute('aria-pressed', String(lamp));
  };
  const setMood = (name) => {
    if (!MOODS.includes(name)) throw new RangeError(`Unknown lighting mood "${name}". Use one of: ${MOODS.join(', ')}`);
    mood = name;
    render();
  };
  const setLampEnabled = (enabled) => { lamp = Boolean(enabled); render(); };
  const toggleLamp = () => setLampEnabled(!lamp);
  const onRequest = () => {
    const t = now();
    if (t - lastToggle < LAMP_COOLDOWN_MS) return; // event still reported by room-hotspots.js; lamp ignores it
    lastToggle = t;
    toggleLamp();
  };

  render();
  eventRoot.addEventListener('buddy:lamp-requested', onRequest); // eventRoot: where the lamp hotspot lives (default: the stage)
  // enable CSS fades only once the page (and lighting.css) has loaded and painted one frame
  let raf = 0;
  const markReady = () => { raf = requestAnimationFrame(() => { stage.dataset.lightingReady = 'true'; }); };
  if (document.readyState === 'complete') markReady(); else window.addEventListener('load', markReady, { once: true });
  return {
    setMood,
    setLampEnabled,
    toggleLamp,
    getState: () => ({ mood, lamp, lighting: stage.dataset.lighting }),
    reset() { mood = 'warm'; lamp = true; lastToggle = -Infinity; render(); },
    destroy() {
      eventRoot.removeEventListener('buddy:lamp-requested', onRequest);
      window.removeEventListener('load', markReady);
      cancelAnimationFrame(raf);
    },
  };
}
