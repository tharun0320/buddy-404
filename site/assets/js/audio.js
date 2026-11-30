// Stage 4 / 5.3 — Buddy Sound Card: hybrid single-AudioContext engine combining
// self-hosted CC0 hardware recordings (site/assets/audio/) with original Web Audio synthesis.
// Silent by default: zero AudioContext and zero audio fetches occur before explicit visitor opt-in.
// Muting stops every active source and ambience immediately. Nothing in gameplay depends on sound.

export const CUES = Object.freeze([
  'wake', 'sleep', 'dialogue', 'keyboard', 'key', 'enter', 'backspace', 'click',
  'lamp', 'lamp-on', 'lamp-off',
  'evergreen-notification', 'corruption', 'crt-static',
  'telephone-pickup', 'telephone-disconnect',
  'memory-repair', 'memory-complete',
  'floppy-select', 'floppy-copy', 'floppy-done',
  'restore', 'startup',
]);

export const SAMPLES = Object.freeze({
  'key-01': '/assets/audio/key-01.mp3',
  'key-02': '/assets/audio/key-02.mp3',
  'key-03': '/assets/audio/key-03.mp3',
  'key-04': '/assets/audio/key-04.mp3',
  'key-05': '/assets/audio/key-05.mp3',
  enter: '/assets/audio/enter.mp3',
  'mechanical-click': '/assets/audio/mechanical-click.mp3',
  'lamp-on': '/assets/audio/lamp-on.mp3',
  'lamp-off': '/assets/audio/lamp-off.mp3',
  'crt-on': '/assets/audio/crt-on.mp3',
  'crt-off': '/assets/audio/crt-off.mp3',
  'computer-hum': '/assets/audio/computer-hum.mp3',
  'telephone-pickup': '/assets/audio/telephone-pickup.mp3',
  'telephone-disconnect': '/assets/audio/telephone-disconnect.mp3',
  'floppy-select': '/assets/audio/floppy-select.mp3',
  'floppy-write': '/assets/audio/floppy-write.mp3',
  'floppy-done': '/assets/audio/floppy-done.mp3',
  'crt-static': '/assets/audio/crt-static.mp3',
});

const KEY_SAMPLES = Object.freeze(['key-01', 'key-02', 'key-03', 'key-04', 'key-05']);
const CORE_PREWARM = Object.freeze(['computer-hum', 'key-01', 'key-02', 'key-03', 'key-04', 'key-05', 'enter', 'mechanical-click', 'lamp-on', 'lamp-off', 'crt-on', 'crt-off']);
const MIN_GAP_MS = Object.freeze({
  dialogue: 115,
  key: 115,
  keyboard: 100,
  backspace: 100,
  enter: 120,
  click: 70,
  'memory-repair': 60,
  'floppy-copy': 380,
});
const MASTER = 0.55;
const AMBIENT_SYNTH_GAIN = 0.014;
const AMBIENT_SAMPLE_GAIN = 0.085;
const PUNCTUATION_RE = /^[\s.,!?;:…—–\-()[\]"'“”‘’]$/;

export function initAudio({
  AudioCtx = window.AudioContext || window.webkitAudioContext,
  now = () => performance.now(),
  fetcher = (...args) => window.fetch(...args),
} = {}) {
  let ctx = null;
  let master = null;
  let enabled = false;
  let available = typeof AudioCtx === 'function';
  let contexts = 0;
  let ambient = null;          // { kind: 'sample'|'synth', nodes, gain }
  let ambientLevel = 1;
  let quietScene = false;
  let ambientWanted = false;   // what the story asked for; applied only while enabled
  let lastKeyIdx = -1;
  let nextTypeAt = 0;
  let typingCount = 0;
  let fetchCount = 0;
  let hiddenPaused = false;

  const active = new Set();    // all scheduled non-ambient sources
  const channels = new Map();  // single-voice channels (e.g. 'typing', 'floppy', 'static')
  const last = new Map();
  const buffers = new Map();   // decoded AudioBuffer cache (sampleKey -> AudioBuffer)
  const pending = new Map();   // deduplicated in-flight Promises (sampleKey -> Promise)
  const failed = new Set();    // samples that failed to fetch/decode (avoid retry loops)

  function ensure() {
    if (ctx) return ctx;
    try {
      ctx = new AudioCtx();
      contexts++;
      master = ctx.createGain();
      master.gain.value = MASTER;
      master.connect(ctx.destination);
    } catch {
      available = false;
      ctx = null;
    }
    return ctx;
  }

  const track = (src, channel, ...extra) => {
    active.add(src);
    if (channel) {
      const prev = channels.get(channel);
      if (prev && prev !== src) {
        try { prev.stop(); } catch { /* already stopped */ }
        active.delete(prev);
      }
      channels.set(channel, src);
    }
    src.onended = () => {
      active.delete(src);
      if (channel && channels.get(channel) === src) channels.delete(channel);
      try { src.disconnect(); } catch { /* noop */ }
      for (const n of extra) { try { n.disconnect(); } catch { /* noop */ } }
    };
  };

  function stopChannel(channel) {
    const prev = channels.get(channel);
    if (!prev) return;
    channels.delete(channel);
    active.delete(prev);
    try { prev.stop(); } catch { /* already stopped */ }
  }

  function stopAllActive() {
    for (const src of active) { try { src.stop(); } catch { /* not started */ } }
    active.clear();
    channels.clear();
  }

  /** Lazy-load & decode a single sample once; deduplicates concurrent fetches. */
  function loadSample(key) {
    if (!ctx || !SAMPLES[key] || failed.has(key)) return Promise.resolve(null);
    if (buffers.has(key)) return Promise.resolve(buffers.get(key));
    if (pending.has(key)) return pending.get(key);
    fetchCount++;
    const p = Promise.resolve()
      .then(() => fetcher(SAMPLES[key]))
      .then((res) => {
        if (!res || !res.ok) throw new Error(`HTTP ${res?.status ?? 0}`);
        return res.arrayBuffer();
      })
      .then((ab) => ctx.decodeAudioData(ab))
      .then((decoded) => {
        buffers.set(key, decoded);
        pending.delete(key);
        if (key === 'computer-hum' && enabled && ambientWanted && !quietScene && ambient?.kind === 'synth') {
          swapAmbientToSample();
        }
        return decoded;
      })
      .catch(() => {
        pending.delete(key);
        failed.add(key);
        return null;
      });
    pending.set(key, p);
    return p;
  }

  /** Play a decoded recorded sample; returns false if not cached yet (triggering lazy load + fallback). */
  function playSample(key, { gain = 0.25, rate = 1, at = 0, channel = null, lowpass = 0, maxDur = 0 } = {}) {
    if (!ctx) return false;
    const buf = buffers.get(key);
    if (!buf) {
      loadSample(key);
      return false;
    }
    const t0 = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(rate, t0);
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, t0);
    const extras = [env];
    let head = src;
    if (lowpass > 0) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = lowpass;
      head.connect(lp);
      head = lp;
      extras.push(lp);
    }
    head.connect(env).connect(master);
    src.start(t0);
    if (maxDur > 0 && maxDur < buf.duration / rate) {
      const end = t0 + maxDur;
      env.gain.setValueAtTime(gain, Math.max(t0, end - 0.03));
      env.gain.exponentialRampToValueAtTime(0.0001, end);
      src.stop(end + 0.01);
    }
    track(src, channel, ...extras);
    return true;
  }

  /** One enveloped oscillator: quick attack, exponential release (no clicks, no sudden peaks). */
  function tone({ type = 'sine', freq, to, at = 0, dur, gain = 0.04, channel = null }) {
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
    track(osc, channel, env);
  }

  /** Filtered noise burst fallback when a mechanical sample is unavailable or still downloading. */
  function noise({ at = 0, dur, gain = 0.03, freq = 1800, q = 1.2, channel = null }) {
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
    track(src, channel, band, env);
  }

  function pickKeySample() {
    let idx = Math.floor(Math.random() * KEY_SAMPLES.length);
    if (idx === lastKeyIdx) idx = (idx + 1) % KEY_SAMPLES.length;
    lastKeyIdx = idx;
    return KEY_SAMPLES[idx];
  }

  function playKeystroke({ gain = 0.17, rateBase = 1.0, channel = 'typing' } = {}) {
    const key = pickKeySample();
    const rate = rateBase * (0.94 + Math.random() * 0.13);
    const vol = gain * (0.86 + Math.random() * 0.28);
    if (!playSample(key, { gain: vol, rate, channel })) {
      noise({ dur: 0.028, gain: 0.04, freq: 2600 + Math.random() * 600, q: 2.2, channel });
    }
  }

  // Hybrid cue palette: recorded hardware samples for physical interactions + original synthesis
  // for Buddy's restoration/startup/memory feedback and Evergreen's clean artificial chimes.
  const RECIPES = {
    wake: () => {
      if (!playSample('crt-on', { gain: 0.24 })) {
        noise({ dur: 0.04, gain: 0.05, freq: 1400, q: 1.5 });
      }
      tone({ type: 'triangle', freq: 196, to: 392, at: 0.05, dur: 0.30, gain: 0.022 });
    },
    sleep: () => {
      if (!playSample('crt-off', { gain: 0.22 })) {
        noise({ dur: 0.035, gain: 0.045, freq: 1200, q: 1.5 });
      }
      tone({ type: 'triangle', freq: 340, to: 110, at: 0.04, dur: 0.35, gain: 0.02 });
    },
    dialogue: () => playKeystroke({ gain: 0.16, channel: 'typing' }),
    key: () => playKeystroke({ gain: 0.18, channel: 'typing' }),
    keyboard: () => playKeystroke({ gain: 0.20, channel: 'typing' }),
    backspace: () => playKeystroke({ gain: 0.13, rateBase: 0.90, channel: 'typing' }),
    enter: () => {
      if (!playSample('enter', { gain: 0.26, rate: 0.97 + Math.random() * 0.06, channel: 'typing' })) {
        noise({ dur: 0.04, gain: 0.055, freq: 1900, q: 1.8, channel: 'typing' });
      }
    },
    click: () => {
      if (!playSample('mechanical-click', { gain: 0.20 })) {
        noise({ dur: 0.025, gain: 0.04, freq: 2800, q: 2 });
      }
    },
    lamp: () => {
      if (!playSample('lamp-on', { gain: 0.24 })) {
        noise({ dur: 0.03, gain: 0.06, freq: 2400 });
      }
    },
    'lamp-on': () => {
      if (!playSample('lamp-on', { gain: 0.24 })) {
        noise({ dur: 0.03, gain: 0.06, freq: 2400 });
      }
    },
    'lamp-off': () => {
      if (!playSample('lamp-off', { gain: 0.24 })) {
        noise({ dur: 0.03, gain: 0.055, freq: 1900 });
      }
    },
    'evergreen-notification': () => {
      tone({ freq: 880, dur: 0.18, gain: 0.03 });
      tone({ freq: 1318.5, at: 0.11, dur: 0.32, gain: 0.025 });
    },
    'crt-static': () => {
      if (!playSample('crt-static', { gain: 0.15, channel: 'static', maxDur: 0.38 })) {
        noise({ dur: 0.26, gain: 0.022, freq: 2400, q: 0.9, channel: 'static' });
      }
    },
    corruption: () => {
      if (!playSample('crt-static', { gain: 0.18, channel: 'static', maxDur: 0.44 })) {
        noise({ dur: 0.32, gain: 0.024, freq: 2100, q: 1.0, channel: 'static' });
      }
      tone({ type: 'sawtooth', freq: 140, to: 92, dur: 0.42, gain: 0.015 });
    },
    'telephone-pickup': () => {
      if (!playSample('telephone-pickup', { gain: 0.24 })) {
        noise({ dur: 0.04, gain: 0.05, freq: 1100, q: 1.6 });
      }
    },
    'telephone-disconnect': () => {
      if (!playSample('telephone-disconnect', { gain: 0.28 })) {
        noise({ dur: 0.04, gain: 0.06, freq: 900 });
      }
      tone({ freq: 480, dur: 0.20, at: 0.08, gain: 0.015 });
      tone({ freq: 620, dur: 0.20, at: 0.08, gain: 0.012 });
    },
    'memory-repair': () => {
      tone({ type: 'triangle', freq: 587.3, dur: 0.09, gain: 0.028 });
      tone({ type: 'triangle', freq: 880, at: 0.055, dur: 0.10, gain: 0.022 });
    },
    'memory-complete': () => {
      [440, 554.4, 659.3].forEach((f, i) => tone({ type: 'triangle', freq: f, at: i * 0.085, dur: 0.26, gain: 0.024 }));
    },
    'floppy-select': () => {
      if (!playSample('floppy-select', { gain: 0.28, channel: 'floppy' })) {
        noise({ dur: 0.08, gain: 0.04, freq: 700, q: 3, channel: 'floppy' });
        noise({ at: 0.12, dur: 0.05, gain: 0.03, freq: 900, q: 3 });
      }
    },
    'floppy-copy': () => {
      if (!playSample('floppy-write', { gain: 0.24, channel: 'floppy', maxDur: 0.44 })) {
        for (let i = 0; i < 3; i++) noise({ at: i * 0.11, dur: 0.05, gain: 0.025, freq: 1100 + i * 60, q: 4 });
      }
    },
    'floppy-done': () => {
      stopChannel('floppy');
      if (!playSample('floppy-done', { gain: 0.24, channel: 'floppy' })) {
        noise({ dur: 0.06, gain: 0.035, freq: 1200, q: 2.5, channel: 'floppy' });
      }
    },
    restore: () => [262, 330, 392, 523].forEach((f, i) => tone({ type: 'triangle', freq: f, at: i * 0.13, dur: 0.5, gain: 0.025 })),
    startup: () => {
      tone({ type: 'triangle', freq: 330, dur: 0.3, gain: 0.025 });
      tone({ type: 'triangle', freq: 392, at: 0.18, dur: 0.35, gain: 0.02 });
    },
  };

  function ambientTargetGain(kind) {
    const base = kind === 'sample' ? AMBIENT_SAMPLE_GAIN : AMBIENT_SYNTH_GAIN;
    return Math.max(0.0001, base * ambientLevel);
  }

  function startSampleAmbient(buf) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(ambientTargetGain('sample'), ctx.currentTime + 1.2);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 950;
    gain.connect(master);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(lp).connect(gain);
    src.start();
    ambient = { kind: 'sample', nodes: [src], gain, extra: [lp] };
  }

  function startSynthAmbient() {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(ambientTargetGain('synth'), ctx.currentTime + 1.2);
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
    ambient = { kind: 'synth', nodes: [...nodes, air], gain, extra: [low, airGain] };
  }

  /** Start quiet room ambience: uses recorded computer-hum.mp3 once decoded, with warm synth fallback. */
  function startAmbient() {
    if (ambient || !ctx) return;
    const buf = buffers.get('computer-hum');
    if (buf) {
      startSampleAmbient(buf);
    } else {
      startSynthAmbient();
      loadSample('computer-hum');
    }
  }

  function swapAmbientToSample() {
    const buf = buffers.get('computer-hum');
    if (!buf || !ctx || !ambient || ambient.kind === 'sample') return;
    stopAmbient({ fade: true });
    startSampleAmbient(buf);
  }

  function stopAmbient({ fade = true } = {}) {
    if (!ambient) return;
    const { nodes, gain, extra = [] } = ambient;
    ambient = null;
    const end = ctx.currentTime + (fade ? 0.4 : 0);
    if (fade) {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
    }
    for (const n of nodes) { try { n.stop(end + 0.02); } catch { /* already stopped */ } }
    setTimeout(() => {
      try { gain.disconnect(); } catch { /* noop */ }
      for (const e of extra) { try { e.disconnect(); } catch { /* noop */ } }
    }, fade ? 500 : 0);
  }

  const onVisibility = () => {
    if (!enabled || !ctx) return;
    if (document.hidden) {
      hiddenPaused = true;
      stopAllActive();
      ctx.suspend?.();
    } else if (hiddenPaused) {
      hiddenPaused = false;
      ctx.resume?.();
    }
  };
  document.addEventListener?.('visibilitychange', onVisibility);

  const api = {
    CUES,
    SAMPLES,
    get enabled() { return enabled; },
    get available() { return available; },
    /** Only an explicit visitor action calls this with true. */
    setEnabled(on) {
      if (on && !ensure()) return false;
      enabled = Boolean(on) && available;
      if (!ctx) return enabled;
      if (enabled) {
        hiddenPaused = false;
        ctx.resume?.();
        // Lazy-load core mechanical samples only after explicit opt-in (never blocking UI)
        for (const k of CORE_PREWARM) loadSample(k);
        if (ambientWanted && !quietScene) startAmbient();
      } else {
        nextTypeAt = 0;
        stopAllActive();
        stopAmbient({ fade: false });
        ctx.suspend?.(); // silence now, not after a fade
      }
      return enabled;
    },
    toggle() { return api.setEnabled(!enabled); },
    /** Request a cue. Ignored while muted, unknown, quiet scene, or repeated too quickly. */
    cue(name) {
      if (!enabled || !ctx || quietScene || !RECIPES[name]) return false;
      const t = now();
      if (t - (last.get(name) ?? -Infinity) < (MIN_GAP_MS[name] ?? 120)) return false;
      last.set(name, t);
      RECIPES[name]();
      return true;
    },
    /** Natural, rate-limited mechanical keystroke during dialogue typing (~6–9 keys/sec max). */
    typeCluster(cluster = '') {
      if (!enabled || !ctx || quietScene) return false;
      const t = now();
      if (PUNCTUATION_RE.test(cluster)) {
        if (/[.!?…—–]/.test(cluster)) nextTypeAt = Math.max(nextTypeAt, t + 140);
        return false;
      }
      if (t < nextTypeAt) return false;
      nextTypeAt = t + 118 + Math.round(Math.random() * 32); // ~6.6–8.5 keys/sec
      typingCount++;
      playKeystroke({ gain: 0.16, channel: 'typing' });
      return true;
    },
    /** Stop any active dialogue typing voice immediately (line completed, skipped, or scene changed). */
    stopTyping() {
      nextTypeAt = 0;
      stopChannel('typing');
    },
    /** Cancel transient playback on scene changes without cutting ambient hum if still wanted. */
    stopTransient() {
      nextTypeAt = 0;
      stopAllActive();
    },
    /** Warm up scene-specific samples asynchronously when enabled. */
    preload(keys) {
      if (!enabled || !ctx) return;
      for (const k of keys) loadSample(k);
    },
    /** The story's wish for the room ambience (e.g. off for REASON.TXT and Endings A/D). */
    ambient(on, level = 1, silent = false) {
      quietScene = silent;
      ambientWanted = Boolean(on);
      const changed = ambientLevel !== level;
      ambientLevel = level;
      if (!enabled || !ctx) return;
      if (silent) {
        nextTypeAt = 0;
        stopAllActive();
      }
      if (!ambientWanted) { stopAmbient({ fade: !silent }); return; }
      if (!ambient) startAmbient();
      else if (changed) {
        const gain = ambient.gain.gain;
        gain.cancelScheduledValues(ctx.currentTime);
        gain.setTargetAtTime(ambientTargetGain(ambient.kind), ctx.currentTime, 0.2);
      }
    },
    /** Test/debug aid. */
    getState: () => ({
      enabled,
      available,
      contexts,
      contextState: ctx?.state ?? 'none',
      ambient: Boolean(ambient),
      ambientMode: ambient?.kind ?? 'none',
      activeSources: active.size,
      loadedSamples: [...buffers.keys()],
      fetchCount,
      typingCount,
    }),
    destroy() {
      document.removeEventListener?.('visibilitychange', onVisibility);
      api.setEnabled(false);
      ctx?.close?.();
      ctx = null;
    },
  };
  return api;
}
