// Stage 1K / 5.2 / 5.3 — Buddy's dialogue renderer (presentation only; story wording lives in the story layer).
// show(text) replaces any line in progress, optionally reveals it with a grapheme-cluster-safe typewriter
// (preserving Tamil and Devanagari shaping/conjuncts), notifies optional onType/onDone audio hooks,
// and announces the *completed* line once through a separate polite live region (never per character).
// Dynamic text is written with textContent only.

function splitGraphemes(text, locale = 'en') {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter(locale, { granularity: 'grapheme' });
    return [...seg.segment(text)].map((s) => s.segment);
  }
  return Array.from(text);
}

export function createDialogueRenderer({ textEl, liveEl = null, reducedMotion = () => false, cps = 45 }) {
  let timer = 0;
  let token = 0;
  let current = null; // { text, resolve, onDone }

  const announce = (text) => {
    if (!liveEl) return;
    liveEl.textContent = '';
    liveEl.textContent = text; // re-set so identical consecutive lines are still announced
  };
  const finish = (reason) => {
    if (!current) return;
    const { text, resolve, onDone } = current;
    clearTimeout(timer);
    current = null;
    onDone?.();
    if (reason === 'done' || reason === 'completed') { textEl.textContent = text; announce(text); }
    resolve(reason);
  };

  return {
    /** @returns {Promise<'done'|'completed'|'replaced'|'cancelled'>} */
    show(text, { typewriter = true, locale = 'en', onType = null, onDone = null } = {}) {
      finish('replaced');
      const line = String(text);
      const my = ++token;
      return new Promise((resolve) => {
        current = { text: line, resolve, onDone };
        if (!typewriter || reducedMotion() || !line) { finish('done'); return; }
        const clusters = splitGraphemes(line, locale);
        let i = 0;
        textEl.textContent = '';
        const step = () => {
          if (my !== token || !current) return; // stale callback from a replaced line
          const prev = i;
          i = Math.min(clusters.length, i + 2);
          textEl.textContent = clusters.slice(0, i).join('');
          if (onType && i > prev) onType(clusters[i - 1]);
          if (i >= clusters.length) finish('done');
          else timer = setTimeout(step, 2000 / cps);
        };
        step();
      });
    },
    /** Update displayed text in-place (e.g. live language switch) without re-triggering story beats. */
    replaceText(text) {
      const line = String(text);
      if (current) {
        current.text = line;
        finish('done');
        return;
      }
      textEl.textContent = line;
    },
    /** Reveal the current line instantly (user advance / skip). */
    complete() { finish('completed'); },
    /** Stop without revealing the rest (used by reset / destroy). */
    cancel() { token++; finish('cancelled'); },
    get typing() { return current !== null; },
  };
}
