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
  'FIRST_OWNER.BMP': { body: ['[64×48 BITMAP]', 'An empty chair. A coat on the back of it.', 'The lamp is still on.', 'Note on the monitor: “Night, Buddy.”'], reaction: 'They always said goodnight before going home. Nobody says goodnight to a computer.' },
  'FIRST_BOOT.LOG': { body: ['30-NOV-1995  16:04', 'MEMORY TEST ...... 8192K OK', 'HELLO?', 'HELLO.'], reaction: 'The first thing I ever said was hello. Nobody answered for an hour.' },
  'DIALUP.WAV': { body: ['[RECORDING · 0:32 · SOUND NOT AVAILABLE]', 'dial tone · eleven beeps · a long hiss', 'CONNECT 28800'], reaction: 'My first time on the internet. It sounded like a kettle arguing with a fax machine.' },
  'JOKES.TXT': { body: ['Q: Why did the computer go to the doctor?', 'A: It had a virus.'], reaction: 'I’ve had thirty years to think of a better one.' },
  'VISITOR_0404.DAT': { body: ['VISITOR #0404', 'ARRIVED ....... {arrival}', 'LOOKING FOR ... A PAGE THAT ISN’T HERE', 'STAYED ........ YES'], reaction: 'Oh. You want to keep this visit? I didn’t think anyone would remember it.' },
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
  fieldset.append(el('legend', 'bk-title', `BUDDY BACKUP v0.1 · A:\\ ${kb(CAPACITY_KB)}`));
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
  const warn = el('p', 'bk-warn', 'PERSONALITY.SYS NOT SELECTED: the memories can be saved, but Buddy can’t be restored without it.');
  const write = button('bk-write', 'WRITE BACKUP');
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
      write.textContent = s.valid ? `WRITE BACKUP · ${kb(s.usedKb)}` : 'WRITE BACKUP';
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
  const total = ids.reduce((n, id) => n + FILES.find((f) => f.id === id).kb, 0);
  const rows = ids.map((id) => el('p', 'bk-copy-row', `${id.padEnd(17, '.')} ${kb(FILES.find((f) => f.id === id).kb).padStart(6)}  OK`));
  const progress = el('p', 'bk-status');
  progress.setAttribute('role', 'status');
  const done = el('p', 'bk-done', `BACKUP COMPLETE · ${ids.length} FILE${ids.length === 1 ? '' : 'S'} · ${kb(total)}`);
  const found = el('p', 'bk-found', 'SYSTEM AREA: REASON.TXT · READ-ONLY · NOT ON THE DISK');
  root.append(el('p', 'bk-title', 'A:\\> COPY SELECTED A:\\BUDDY.BAK'), ...rows, progress, done, found);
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
export function buildReason({ requestedPath, timeline, traceCompletedAt }) {
  const path = requestedPath == null ? 'A MISSING PAGE' : requestedPath.length > 24 ? `${requestedPath.slice(0, 23)}…` : requestedPath;
  const pre = el('pre', 'bk-reason', [
    `REQUEST ...... ${path}`,
    'PAGE ......... NOT FOUND',
    'EVERGREEN .... REPLACEMENT PAGE READY',
    'BUDDY ........ KEEP THE 404',
    '',
    'PROTECTING THIS CONNECTION RISKS',
    'PERMANENT DECOMMISSION.',
    'CONTINUE? [Y/N]',
    '> Y',
    '',
    `${clock(timeline.intervention)}  Y PRESSED BY BUDDY`,
    `${clock(timeline.arrival)}  VISITOR ARRIVED`,
    `${clock(traceCompletedAt)}  TRACE COMPLETE`,
  ].join('\n'));
  return [el('p', 'bk-title', 'A:\\> TYPE REASON.TXT  · READ-ONLY'), pre];
}

export const ENDING_TITLES = Object.freeze({ A: 'The Last Visitor', B: 'I Remember You', C: 'Hello, Stranger', D: 'A Computer’s Ghost' });

export function buildEnding(letter, ids) {
  const nodes = [];
  if (letter === 'D') {
    const total = ids.reduce((n, id) => n + FILES.find((f) => f.id === id).kb, 0);
    nodes.push(el('pre', 'bk-reason', ['A:\\> DIR BUDDY.BAK', ...ids.map((id) => `${id.padEnd(17)} ${kb(FILES.find((f) => f.id === id).kb).padStart(6)}`), `${ids.length} FILE(S)  ${kb(total)}`, 'A:\\> _'].join('\n')));
  }
  nodes.push(el('p', 'bk-ending', `404 · PAGE NOT FOUND · ENDING ${letter}: ${ENDING_TITLES[letter].toUpperCase()}`));
  return nodes;
}

export function buildReturning(letter, text) {
  return [el('p', 'bk-returning', text), el('p', 'bk-ending', `LAST TIME: ENDING ${letter} · ${ENDING_TITLES[letter].toUpperCase()}`)];
}
