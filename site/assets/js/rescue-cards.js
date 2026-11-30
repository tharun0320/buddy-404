// Stage 3 — Buddy's rescue screens (presentation only). story.js owns every state change and calls
// these builders; all text is written with textContent. Phosphor DOS-style utility, not a dashboard.
import { CAPACITY_KB, FILES } from './backup.js';

const el = (tag, className, text) => Object.assign(document.createElement(tag), className ? { className } : {}, text != null ? { textContent: text } : {});
const kb = (n) => `${n.toLocaleString('en-US')} KB`;
const clock = (ms) => new Date(ms).toTimeString().slice(0, 8);
const button = (className, text) => Object.assign(el('button', className, text), { type: 'button' });

/** Short original memories. Buddy's reaction appears only when a file is opened, never per checkbox. */
export const PREVIEWS = Object.freeze({
  'PERSONALITY.SYS': { body: ['NAME ........ BUDDY', 'HONESTY ..... ALWAYS', 'LAMP ........ LEAVE ON', 'WHEN LOST ... SAY SO'], reaction: 'That’s me. The important bits, anyway.' },
  'FIRST_OWNER.BMP': { body: ['[64×48 BITMAP · FIRST OWNER’S PHOTOGRAPH]', 'An empty chair. A coat on the back of it.', 'The lamp is still on.', 'Note on the monitor: “Night, Buddy.”'], reaction: 'They always said goodnight before going home. Nobody says goodnight to a computer.' },
  'FIRST_BOOT.LOG': { body: ['30-NOV-1995  16:04', 'MEMORY TEST ...... 8192K OK', 'HELLO?', 'HELLO.'], reaction: 'The first thing I ever said was hello. Nobody answered for an hour.' },
  'DIALUP.WAV': { body: ['[RECORDING · 0:32 · SOUND NOT AVAILABLE]', 'dial tone · eleven beeps · a long hiss', 'CONNECT 28800'], reaction: 'My first time on the internet. It sounded like a kettle arguing with a fax machine.' },
  'JOKES.TXT': { body: ['Q: Why was the computer cold?', 'A: It left its Windows open.'], reaction: 'I’ve had thirty years to think of a better one.' },
  'VISITOR_0404.DAT': { body: ['VISITOR #0404 · FICTIONAL RECORD', 'ARRIVED ....... {arrival}', 'LOOKING FOR ... A PAGE THAT ISN’T HERE', 'STAYED ........ YES'], reaction: 'Oh. You want to keep this visit? I didn’t think anyone would remember it.' },
});

export function statusText(s) {
  if (s.empty) return 'NOTHING SELECTED · CHOOSE AT LEAST ONE FILE';
  if (s.overKb) return `OVER CAPACITY BY ${kb(s.overKb)} · REMOVE A FILE TO WRITE THE DISK`;
  return `USED ${kb(s.usedKb)} OF ${kb(CAPACITY_KB)} · FREE ${kb(s.freeKb)}`;
}

/** The backup utility. Selection lives in the checkboxes; story.js reads it and owns the scene. */
export function buildUtility({ timeline, onChange, onPreview, onWrite }) {
  const root = el('div', 'bk');
  const files = el('div', 'bk-files');
  const fieldset = el('fieldset', 'bk-list');
  fieldset.append(el('legend', 'bk-title', 'BUDDY BACKUP UTILITY'));
  fieldset.append(el('p', 'bk-intro', 'Choose what to keep.'), el('p', 'bk-size', '2,080 KB available · 1,440 KB disk'));
  const boxes = FILES.map((f, i) => {
    const row = el('div', 'bk-row');
    const box = Object.assign(el('input'), { type: 'checkbox', id: `bk-file-${i}`, value: f.id });
    const label = el('label', 'bk-label');
    label.htmlFor = box.id;
    label.append(el('span', 'bk-name', f.id), el('span', 'bk-size', kb(f.kb)));
    const view = button('bk-view', 'VIEW');
    view.setAttribute('aria-label', `View ${f.id}`);
    view.dataset.preview = f.id;
    row.append(box, label, view);
    fieldset.append(row);
    return box;
  });
  const meter = el('p', 'bk-meter');
  meter.setAttribute('aria-hidden', 'true');
  const status = el('p', 'bk-status');
  status.setAttribute('role', 'status');
  const warn = el('p', 'bk-warn', 'Without PERSONALITY.SYS, Buddy stays offline.');
  const write = button('bk-write', 'Write backup');
  write.setAttribute('aria-describedby', 'bk-status');
  status.id = 'bk-status';
  files.append(fieldset, meter, status, warn, write);

  const preview = el('div', 'bk-preview');
  preview.hidden = true;
  const title = el('p', 'bk-title');
  const body = el('pre', 'bk-body');
  const reaction = el('p', 'bk-reaction');
  const back = button('bk-back', 'BACK TO FILES');
  preview.append(title, body, reaction, back);
  root.append(files, preview);

  fieldset.addEventListener('change', () => onChange(boxes.filter((b) => b.checked).map((b) => b.value)));
  fieldset.addEventListener('click', (e) => { const id = e.target.closest('[data-preview]')?.dataset.preview; if (id) onPreview(id); });
  write.addEventListener('click', () => onWrite());
  let returnTo = null;
  back.addEventListener('click', () => api.closePreview());

  const api = {
    root,
    selection: () => boxes.filter((b) => b.checked).map((b) => b.value),
    update(s) {
      const filled = Math.min(20, Math.round((s.usedKb / CAPACITY_KB) * 20));
      meter.textContent = `[${'#'.repeat(filled)}${'.'.repeat(20 - filled)}]${s.overKb ? ' FULL' : ''}`;
      status.textContent = statusText(s);
      root.dataset.over = String(s.overKb > 0);
      warn.hidden = s.empty || !s.missingPersonality;
      write.disabled = !s.valid;
    },
    /** @returns {string} text to announce */
    openPreview(id) {
      const p = PREVIEWS[id];
      returnTo = fieldset.querySelector(`[data-preview="${id}"]`);
      title.textContent = `A:\\> TYPE ${id}`;
      body.textContent = p.body.join('\n').replace('{arrival}', clock(timeline.arrival));
      reaction.textContent = `BUDDY: ${p.reaction}`;
      files.hidden = true;
      preview.hidden = false;
      back.focus();
      return `${id}: ${body.textContent.replace(/\n/g, ' ')} — Buddy: ${p.reaction}`;
    },
    closePreview() {
      if (preview.hidden) return;
      preview.hidden = true;
      files.hidden = false;
      returnTo?.focus();
    },
    freeze() { for (const b of boxes) b.disabled = true; write.disabled = true; },
  };
  return api;
}

/** Fictional copy. reveal(n) shows the first n rows; nothing is written to the visitor's machine. */
export function buildCopy(ids) {
  const root = el('div', 'bk');
  const rows = ids.map((id) => el('p', 'bk-copy-row', `${id.padEnd(17, '.')} ${kb(FILES.find((f) => f.id === id).kb).padStart(6)}  OK`));
  const progress = el('p', 'bk-status');
  progress.setAttribute('role', 'status');
  const done = el('p', 'bk-done', 'BACKUP COMPLETE');
  const found = el('p', 'bk-found', 'RECOVERED SYSTEM LOG: REASON.TXT');
  root.append(el('p', 'bk-title', 'BUDDY BACKUP UTILITY'), ...rows, progress, done, found);
  const reveal = (n) => {
    rows.forEach((r, i) => { r.hidden = i >= n; });
    const complete = n >= rows.length;
    progress.textContent = complete ? '[####################] 100%' : `COPYING ${n + 1} OF ${rows.length} · ${ids[n]}`;
    done.hidden = found.hidden = !complete;
  };
  reveal(0);
  return { root, reveal, count: rows.length };
}

/** REASON.TXT: the frozen prompt, answered by Buddy before the visitor arrived. */
export function buildReason({ timeline, traceCompletedAt }) {
  const pre = el('pre', 'bk-reason', [
    'DESTINATION: NOT FOUND',
    'FABRICATED PAGE: BLOCKED',
    '',
    'WARNING:',
    'PROTECTING THIS CONNECTION',
    'RISKS PERMANENT DECOMMISSION.',
    '',
    'CONTINUE? [Y/N]',
    '> Y',
    '',
    'Y PRESSED BY BUDDY: ' + clock(timeline.intervention),
    'VISITOR ARRIVED: ' + clock(timeline.arrival),
    'TRACE COMPLETE: ' + clock(traceCompletedAt),
  ].join('\n'));
  return [el('h2', 'bk-title', 'REASON.TXT'), pre];
}

export function buildEnding(letter, ids) {
  const nodes = [];
  if (letter === 'D') {
    const files = el('ul', 'bk-saved');
    files.append(...ids.map((id) => el('li', null, id)));
    nodes.push(
      el('h2', 'bk-title', 'BACKUP RECOVERED'),
      el('p', null, 'MEMORY FILES AVAILABLE'),
      files,
      el('p', 'bk-warn', 'PERSONALITY.SYS — NOT RECOVERED'),
    );
  }
  nodes.push(el('p', 'bk-ending', '404 · Page not found'));
  return nodes;
}

export function buildReturning(letter, ids, text) {
  const nodes = buildEnding(letter, ids);
  if (letter === 'A') nodes.unshift(el('p', 'bk-returning', text));
  return nodes;
}

export const DAMAGED_BLOCKS = Object.freeze([2, 9, 13, 22, 28, 33]);

export function buildMemory(onRepair) {
  const root = el('section', 'memory');
  root.setAttribute('aria-label', 'Memory repair');
  const dialogue = el('div');
  dialogue.dataset.storyDialogue = '';
  const grid = el('div', 'memory-grid');
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', 'Memory blocks');
  const instruction = el('p', null, 'Select the damaged memory blocks to repair them.');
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
  root.append(
    el('h2', 'bk-title', 'MEMORY REPAIR v1.0'),
    dialogue,
    instruction,
    grid, status,
  );
  return {
    root,
    update(repaired) {
      blocks.forEach((block, index) => {
        const state = repaired.has(index) ? 'repaired' : DAMAGED_BLOCKS.includes(index) ? 'damaged' : 'healthy';
        if (block.dataset.state === state) return;
        block.dataset.state = state;
        block.textContent = { healthy: '·', damaged: '!', repaired: '✓' }[state];
        block.setAttribute('aria-label', 'Block ' + (index + 1) + ': ' + state);
      });
      const progress = repaired.size + ' / ' + DAMAGED_BLOCKS.length + ' blocks repaired';
      const complete = repaired.size === DAMAGED_BLOCKS.length;
      instruction.hidden = complete;
      status.textContent = complete ? progress + ' · MEMORY RECOVERED' : progress;
    },
  };
}
