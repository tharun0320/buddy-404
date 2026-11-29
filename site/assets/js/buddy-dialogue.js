// Stage 1K — Buddy's dialogue renderer (presentation only; story wording lives in the story layer).
// show(text) replaces any line in progress, optionally reveals it with a restrained typewriter,
// and announces the *completed* line once through a separate polite live region (never per character).
// Dynamic text is written with textContent only.
export function createDialogueRenderer({ textEl, liveEl = null, reducedMotion = () => false, cps = 45 }) {
  let timer = 0;
  let token = 0;
  let current = null; // { text, resolve }

  const announce = (text) => {
    if (!liveEl) return;
    liveEl.textContent = '';
    liveEl.textContent = text; // re-set so identical consecutive lines are still announced
  };
  const finish = (reason) => {
    if (!current) return;
    const { text, resolve } = current;
    clearTimeout(timer);
    current = null;
    if (reason === 'done' || reason === 'completed') { textEl.textContent = text; announce(text); }
    resolve(reason);
  };

  return {
    /** @returns {Promise<'done'|'completed'|'replaced'|'cancelled'>} */
    show(text, { typewriter = true } = {}) {
      finish('replaced');
      const line = String(text);
      const my = ++token;
      return new Promise((resolve) => {
        current = { text: line, resolve };
        if (!typewriter || reducedMotion() || !line) { finish('done'); return; }
        let i = 0;
        textEl.textContent = '';
        const step = () => {
          if (my !== token || !current) return; // stale callback from a replaced line
          i = Math.min(line.length, i + 2);
          textEl.textContent = line.slice(0, i);
          if (i >= line.length) finish('done');
          else timer = setTimeout(step, 2000 / cps);
        };
        step();
      });
    },
    /** Reveal the current line instantly (user advance / skip). */
    complete() { finish('completed'); },
    /** Stop without revealing the rest (used by reset / destroy). */
    cancel() { token++; finish('cancelled'); },
    get typing() { return current !== null; },
  };
}
