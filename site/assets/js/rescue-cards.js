// Stage 3 / 5.2 — Buddy's rescue screens (presentation only). story.js owns every state change and calls
// these builders; all text is written with textContent. Phosphor DOS-style utility, not a dashboard.
import { CAPACITY_KB, FILES } from './backup.js';
import { t as i18nT } from './i18n.js';

const el = (tag, className, text) => Object.assign(document.createElement(tag), className ? { className } : {}, text != null ? { textContent: text } : {});
const kb = (n) => `${n.toLocaleString('en-US')} KB`;
const clock = (ms) => new Date(ms).toTimeString().slice(0, 8);
const button = (className, text) => Object.assign(el('button', className, text), { type: 'button' });
const defaultT = (key, vars) => i18nT(key, 'en', vars);

const PREVIEW_KEYS = Object.freeze({
  'PERSONALITY.SYS': { body: 'prevPersonalityBody', reaction: 'prevPersonalityReact' },
  'FIRST_OWNER.BMP': { body: 'prevOwnerBody', reaction: 'prevOwnerReact' },
  'FIRST_BOOT.LOG': { body: 'prevBootBody', reaction: 'prevBootReact' },
  'DIALUP.WAV': { body: 'prevDialupBody', reaction: 'prevDialupReact' },
  'JOKES.TXT': { body: 'prevJokesBody', reaction: 'prevJokesReact' },
  'VISITOR_0404.DAT': { body: 'prevVisitorBody', reaction: 'prevVisitorReact' },
});

/** Exported English previews for backward compatibility with pure-logic tests. */
export const PREVIEWS = Object.freeze(
  Object.fromEntries(
    Object.entries(PREVIEW_KEYS).map(([id, keys]) => [
      id,
      Object.freeze({ body: defaultT(keys.body).split('\n'), reaction: defaultT(keys.reaction) }),
    ]),
  ),
);

export function statusText(s, translate = defaultT) {
  if (s.empty) return translate('bkEmpty');
  if (s.overKb) return translate('bkOver', { over: kb(s.overKb) });
  return translate('bkUsed', { used: kb(s.usedKb), cap: kb(CAPACITY_KB), free: kb(s.freeKb) });
}

/** The backup utility. Selection lives in the checkboxes; story.js reads it and owns the scene. */
export function buildUtility({ timeline, onChange, onPreview, onWrite, translate = defaultT }) {
  let tr = translate;
  let lastStatus = null;
  let openPreviewId = null;

  const root = el('div', 'bk');
  const files = el('div', 'bk-files');
  const fieldset = el('fieldset', 'bk-list');
  const legend = el('legend', 'bk-title');
  const intro = el('p', 'bk-intro');
  const summary = el('p', 'bk-size');
  fieldset.append(legend, intro, summary);

  const viewBtns = [];
  const boxes = FILES.map((f, i) => {
    const row = el('div', 'bk-row');
    const box = Object.assign(el('input'), { type: 'checkbox', id: `bk-file-${i}`, value: f.id });
    const label = el('label', 'bk-label');
    label.htmlFor = box.id;
    label.append(el('span', 'bk-name', f.id), el('span', 'bk-size', kb(f.kb)));
    const view = button('bk-view', '');
    view.dataset.preview = f.id;
    viewBtns.push({ view, id: f.id });
    row.append(box, label, view);
    fieldset.append(row);
    return box;
  });

  const meter = el('p', 'bk-meter');
  meter.setAttribute('aria-hidden', 'true');
  const status = el('p', 'bk-status');
  status.setAttribute('role', 'status');
  status.id = 'bk-status';
  const warn = el('p', 'bk-warn');
  const write = button('bk-write', '');
  write.setAttribute('aria-describedby', 'bk-status');
  files.append(fieldset, meter, status, warn, write);

  const preview = el('div', 'bk-preview');
  preview.hidden = true;
  const title = el('p', 'bk-title');
  const body = el('pre', 'bk-body');
  const reaction = el('p', 'bk-reaction');
  const back = button('bk-back', '');
  preview.append(title, body, reaction, back);
  root.append(files, preview);

  fieldset.addEventListener('change', () => onChange(boxes.filter((b) => b.checked).map((b) => b.value)));
  fieldset.addEventListener('click', (e) => { const id = e.target.closest('[data-preview]')?.dataset.preview; if (id) onPreview(id); });
  write.addEventListener('click', () => onWrite());
  let returnTo = null;
  back.addEventListener('click', () => api.closePreview());

  function renderPreviewContent(id) {
    const keys = PREVIEW_KEYS[id];
    const bodyText = tr(keys.body, { arrival: clock(timeline.arrival) });
    const reactText = tr(keys.reaction);
    title.textContent = `A:\\> TYPE ${id}`;
    body.textContent = bodyText;
    reaction.textContent = `${tr('bkBuddyPrefix')} ${reactText}`;
    return `${id}: ${bodyText.replace(/\n/g, ' ')} — Buddy: ${reactText}`;
  }

  function applyTexts() {
    legend.textContent = tr('bkTitle');
    intro.textContent = tr('bkIntro');
    summary.textContent = tr('bkSummary');
    for (const { view, id } of viewBtns) {
      view.textContent = tr('bkView');
      view.setAttribute('aria-label', tr('bkViewAria', { id }));
    }
    warn.textContent = tr('bkWarn');
    write.textContent = tr('bkWrite');
    back.textContent = tr('bkBack');
    if (lastStatus) api.update(lastStatus);
    if (openPreviewId) renderPreviewContent(openPreviewId);
  }

  const api = {
    root,
    selection: () => boxes.filter((b) => b.checked).map((b) => b.value),
    update(s) {
      lastStatus = s;
      const filled = Math.min(20, Math.round((s.usedKb / CAPACITY_KB) * 20));
      meter.textContent = `[${'#'.repeat(filled)}${'.'.repeat(20 - filled)}]${s.overKb ? ' ' + tr('bkFull') : ''}`;
      status.textContent = statusText(s, tr);
      root.dataset.over = String(s.overKb > 0);
      warn.hidden = s.empty || !s.missingPersonality;
      write.disabled = !s.valid;
    },
    /** @returns {string} text to announce */
    openPreview(id) {
      openPreviewId = id;
      returnTo = fieldset.querySelector(`[data-preview="${id}"]`);
      const announcement = renderPreviewContent(id);
      files.hidden = true;
      preview.hidden = false;
      back.focus();
      return announcement;
    },
    closePreview() {
      if (preview.hidden) return;
      openPreviewId = null;
      preview.hidden = true;
      files.hidden = false;
      returnTo?.focus();
    },
    localize(nextTranslate) {
      tr = nextTranslate;
      applyTexts();
    },
    freeze() { for (const b of boxes) b.disabled = true; write.disabled = true; },
  };
  applyTexts();
  return api;
}

/** Fictional copy. reveal(n) shows the first n rows; nothing is written to the visitor's machine. */
export function buildCopy(ids, translate = defaultT) {
  let tr = translate;
  let shown = 0;
  const root = el('div', 'bk');
  const heading = el('p', 'bk-title', tr('bkTitle'));
  const rows = ids.map((id) => el('p', 'bk-copy-row', `${id.padEnd(17, '.')} ${kb(FILES.find((f) => f.id === id).kb).padStart(6)}  OK`));
  const progress = el('p', 'bk-status');
  progress.setAttribute('role', 'status');
  const done = el('p', 'bk-done', tr('bkDone'));
  const found = el('p', 'bk-found', tr('bkFound'));
  root.append(heading, ...rows, progress, done, found);
  const reveal = (n) => {
    shown = n;
    rows.forEach((r, i) => { r.hidden = i >= n; });
    const complete = n >= rows.length;
    progress.textContent = complete ? '[####################] 100%' : tr('bkCopying', { n: n + 1, total: rows.length, id: ids[n] });
    done.hidden = found.hidden = !complete;
  };
  const localize = (nextTranslate) => {
    tr = nextTranslate;
    heading.textContent = tr('bkTitle');
    done.textContent = tr('bkDone');
    found.textContent = tr('bkFound');
    reveal(shown);
  };
  reveal(0);
  return { root, reveal, localize, count: rows.length };
}

/** REASON.TXT: the frozen prompt, answered by Buddy before the visitor arrived. */
export function buildReason({ timeline, traceCompletedAt }, translate = defaultT) {
  const pre = el('pre', 'bk-reason', [
    translate('reasonDest'),
    translate('reasonBlocked'),
    '',
    translate('reasonWarnHeading'),
    translate('reasonWarn1'),
    translate('reasonWarn2'),
    '',
    translate('reasonPrompt'),
    '> Y',
    '',
    translate('reasonPressed', { time: clock(timeline.intervention) }),
    translate('reasonArrived', { time: clock(timeline.arrival) }),
    translate('reasonTrace', { time: clock(traceCompletedAt) }),
  ].join('\n'));
  return [el('h2', 'bk-title', 'REASON.TXT'), pre];
}

export function buildEnding(letter, ids, translate = defaultT) {
  const nodes = [];
  if (letter === 'D') {
    const files = el('ul', 'bk-saved');
    files.append(...ids.map((id) => el('li', null, id)));
    nodes.push(
      el('h2', 'bk-title', translate('endDTitle')),
      el('p', null, translate('endDFiles')),
      files,
      el('p', 'bk-warn', translate('endDMissing')),
    );
  }
  nodes.push(el('p', 'bk-ending', translate('status')));
  return nodes;
}

export function buildReturning(letter, ids, text, translate = defaultT) {
  const nodes = buildEnding(letter, ids, translate);
  if (letter === 'A') nodes.unshift(el('p', 'bk-returning', text ?? translate('endAText')));
  return nodes;
}

export const DAMAGED_BLOCKS = Object.freeze([2, 9, 13, 22, 28, 33]);

export function buildMemory(onRepair, translate = defaultT) {
  let tr = translate;
  let lastRepaired = new Set();

  const root = el('section', 'memory');
  const titleEl = el('h2', 'bk-title');
  const dialogue = el('div');
  dialogue.dataset.storyDialogue = '';
  const grid = el('div', 'memory-grid');
  grid.setAttribute('role', 'group');
  const instruction = el('p', null);
  const status = el('p', 'memory-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-atomic', 'true');
  const blocks = Array.from({ length: 36 }, (_, index) => {
    const block = button('memory-block', '');
    block.dataset.memoryBlock = String(index);
    block.addEventListener('click', () => onRepair(index));
    grid.append(block);
    return block;
  });
  root.append(titleEl, dialogue, instruction, grid, status);

  const stateLabel = (state) => ({
    healthy: tr('s13StateHealthy'),
    damaged: tr('s13StateDamaged'),
    repaired: tr('s13StateRepaired'),
  }[state]);

  function applyStatic() {
    root.setAttribute('aria-label', tr('s13Aria'));
    titleEl.textContent = tr('s13Title');
    grid.setAttribute('aria-label', tr('s13GridAria'));
    instruction.textContent = tr('s13Instruction');
  }

  function update(repaired, forceLabels = false) {
    lastRepaired = repaired;
    blocks.forEach((block, index) => {
      const state = repaired.has(index) ? 'repaired' : DAMAGED_BLOCKS.includes(index) ? 'damaged' : 'healthy';
      if (forceLabels || block.dataset.state !== state) {
        block.dataset.state = state;
        block.textContent = { healthy: '·', damaged: '!', repaired: '✓' }[state];
        block.setAttribute('aria-label', tr('s13BlockLabel', { n: index + 1, state: stateLabel(state) }));
      }
    });
    const complete = repaired.size === DAMAGED_BLOCKS.length;
    instruction.hidden = complete;
    status.textContent = tr(complete ? 's13Recovered' : 's13Progress', { done: repaired.size, total: DAMAGED_BLOCKS.length });
  }

  applyStatic();
  return {
    root,
    update,
    localize(nextTranslate) {
      tr = nextTranslate;
      applyStatic();
      update(lastRepaired, true);
    },
  };
}
