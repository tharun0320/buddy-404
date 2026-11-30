// Stage 4 — Buddy Sound Card: one small Web Audio controller with original synthesized cues.
// Silent by default: no AudioContext exists until the visitor turns sound on. Muting stops every
// sound at once (suspend + stop). The story only *requests* named cues; nothing depends on hearing them.

export const CUES = Object.freeze([
  'wake', 'sleep', 'dialogue', 'keyboard', 'lamp', 'evergreen-notification', 'corruption',
  'telephone-disconnect', 'floppy-select', 'floppy-copy', 'restore', 'startup',
]);
const MIN_GAP_MS = { dialogue: 250, keyboard: 60 }; // repeated requests inside the gap are dropped
const MASTER = 0.5;

export function initAudio({ AudioCtx = window.AudioContext || window.webkitAudioContext, now = () => performance.now() } = {}) {
  let ctx = null;
  let master = null;
  let enabled = false;
  let available = typeof AudioCtx === 'function';
  let contexts = 0;
  let ambient = null;          // { nodes, gain } while the fan hum plays
  let ambientLevel = 1;
  let quietScene = false;
  let ambientWanted = false;   // what the story asked for; applied only while enabled
  const active = new Set();    // scheduled sources, so mute can stop them immediately
  const last = new Map();

  function ensure() {
    if (ctx) return ctx;
    try {
      ctx = new AudioCtx();
      contexts++;
      master = ctx.createGain();
      master.gain.value = MASTER;
      master.connect(ctx.destination);
    } catch { available = false; ctx = null; }
    return ctx;
  }
  const track = (src, ...extra) => {
    active.add(src);
    src.onended = () => { active.delete(src); src.disconnect(); for (const n of extra) n.disconnect(); };
  };

  /** One enveloped oscillator: quick attack, exponential release (no clicks, no sudden peaks). */
  function tone({ type = 'sine', freq, to, at = 0, dur, gain = 0.04 }) {
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(gain, t0 + Math.min(0.02, dur / 4));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
    track(osc, env);
  }
  /** Filtered noise burst (floppy head, relay clicks). */
  function noise({ at = 0, dur, gain = 0.03, freq = 1800, q = 1.2 }) {
    const t0 = ctx.currentTime + at;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    const band = ctx.createBiquadFilter();
    const env = ctx.createGain();
    src.buffer = buffer;
    band.type = 'bandpass';
    band.frequency.value = freq;
    band.Q.value = q;
    env.gain.setValueAtTime(gain, t0);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(band).connect(env).connect(master);
    src.start(t0);
    track(src, band, env);
  }

  // Original, restrained palette: Buddy is warm square-ish blips, Evergreen is two clean sines.
  const RECIPES = {
    wake: () => { tone({ type: 'triangle', freq: 196, to: 392, dur: 0.35, gain: 0.035 }); tone({ type: 'triangle', freq: 294, to: 587, at: 0.12, dur: 0.3, gain: 0.025 }); },
    sleep: () => tone({ type: 'triangle', freq: 392, to: 110, dur: 0.45, gain: 0.03 }),
    dialogue: () => { const f = 520 + Math.round(Math.random() * 4) * 40; tone({ type: 'square', freq: f, dur: 0.06, gain: 0.012 }); tone({ type: 'square', freq: f * 1.25, at: 0.07, dur: 0.05, gain: 0.01 }); },
    keyboard: () => noise({ dur: 0.035, gain: 0.05, freq: 3200, q: 2 }),
    lamp: () => { noise({ dur: 0.03, gain: 0.06, freq: 2400 }); noise({ at: 0.05, dur: 0.02, gain: 0.03, freq: 1600 }); },
    'evergreen-notification': () => { tone({ freq: 880, dur: 0.18, gain: 0.03 }); tone({ freq: 1318.5, at: 0.11, dur: 0.32, gain: 0.025 }); },
    corruption: () => { tone({ type: 'sawtooth', freq: 140, to: 92, dur: 0.5, gain: 0.018 }); tone({ type: 'square', freq: 147, to: 97, dur: 0.5, gain: 0.01 }); },
    'telephone-disconnect': () => { noise({ dur: 0.04, gain: 0.06, freq: 900 }); tone({ freq: 480, dur: 0.25, at: 0.08, gain: 0.02 }); tone({ freq: 620, dur: 0.25, at: 0.08, gain: 0.015 }); },
    'floppy-select': () => { noise({ dur: 0.08, gain: 0.04, freq: 700, q: 3 }); noise({ at: 0.12, dur: 0.05, gain: 0.03, freq: 900, q: 3 }); },
    'floppy-copy': () => { for (let i = 0; i < 4; i++) noise({ at: i * 0.09, dur: 0.05, gain: 0.025, freq: 1100 + i * 60, q: 4 }); },
    restore: () => [262, 330, 392, 523].forEach((f, i) => tone({ type: 'triangle', freq: f, at: i * 0.13, dur: 0.5, gain: 0.025 })),
    startup: () => { tone({ type: 'triangle', freq: 330, dur: 0.3, gain: 0.025 }); tone({ type: 'triangle', freq: 392, at: 0.18, dur: 0.35, gain: 0.02 }); },
  };

  /** Quiet fan hum: two low sines and soft filtered air, faded in and out. */
  function startAmbient() {
    if (ambient || !ctx) return;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.014 * ambientLevel, ctx.currentTime + 1.5);
    gain.connect(master);
    const nodes = [60, 120].map((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.value = i ? 0.35 : 1;
      o.connect(g).connect(gain);
      o.start();
      return o;
    });
    const air = ctx.createBufferSource();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    air.buffer = buffer;
    air.loop = true;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 380;
    const airGain = ctx.createGain();
    airGain.gain.value = 0.25;
    air.connect(low).connect(airGain).connect(gain);
    air.start();
    ambient = { nodes: [...nodes, air], gain };
  }
  function stopAmbient({ fade = true } = {}) {
    if (!ambient) return;
    const { nodes, gain } = ambient;
    ambient = null;
    const end = ctx.currentTime + (fade ? 0.4 : 0);
    if (fade) { gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.0001, end); }
    for (const n of nodes) { try { n.stop(end + 0.02); } catch { /* already stopped */ } }
    setTimeout(() => gain.disconnect(), (fade ? 500 : 0));
  }

  const api = {
    CUES,
    get enabled() { return enabled; },
    get available() { return available; },
    /** Only an explicit visitor action calls this with true. */
    setEnabled(on) {
      if (on && !ensure()) return false;
      enabled = Boolean(on) && available;
      if (!ctx) return enabled;
      if (enabled) {
        ctx.resume?.();
        if (ambientWanted) startAmbient();
      } else {
        for (const src of active) { try { src.stop(); } catch { /* not started */ } }
        active.clear();
        stopAmbient({ fade: false });
        ctx.suspend?.(); // silence now, not after a fade
      }
      return enabled;
    },
    toggle() { return api.setEnabled(!enabled); },
    /** Request a cue. Ignored while muted, unknown, or repeated too quickly. */
    cue(name) {
      if (!enabled || !ctx || quietScene || !RECIPES[name]) return false;
      const t = now();
      if (t - (last.get(name) ?? -Infinity) < (MIN_GAP_MS[name] ?? 120)) return false;
      last.set(name, t);
      RECIPES[name]();
      return true;
    },
    /** The story's wish for the fan hum (e.g. off for REASON.TXT and Ending D). */
    ambient(on, level = 1, silent = false) {
      quietScene = silent;
      ambientWanted = Boolean(on);
      const changed = ambientLevel !== level;
      ambientLevel = level;
      if (!enabled || !ctx) return;
      if (silent) {
        for (const src of active) { try { src.stop(); } catch { /* already stopped */ } }
        active.clear();
      }
      if (!ambientWanted) { stopAmbient({ fade: !silent }); return; }
      if (!ambient) startAmbient();
      else if (changed) {
        const gain = ambient.gain.gain;
        gain.cancelScheduledValues(ctx.currentTime);
        gain.setTargetAtTime(0.014 * ambientLevel, ctx.currentTime, 0.2);
      }
    },
    /** Test/debug aid. */
    getState: () => ({ enabled, available, contexts, contextState: ctx?.state ?? 'none', ambient: Boolean(ambient), activeSources: active.size }),
    destroy() { api.setEnabled(false); ctx?.close?.(); ctx = null; },
  };
  return api;
}
