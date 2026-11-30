// Stage 4 — optional side quests: Buddy's five-command terminal and the Evergreen line inspection.
import { FILES } from './backup.js';

export const COMMANDS = Object.freeze(['HELP', 'DIR', 'STATUS', 'ABOUT', 'RESET BUDDY']);
const kb = (n) => `${n.toLocaleString('en-US')} KB`;
const el = (tag, className, text) => Object.assign(document.createElement(tag), className ? { className } : {}, text != null ? { textContent: text } : {});
const button = (className, text) => Object.assign(el('button', className, text), { type: 'button' });

/**
 * Pure command interpreter. `info` describes the current fictional state; nothing here can reveal
 * REASON.TXT unless the visitor already reached it (info.revealed).
 * @returns {{ lines: string[], confirmReset?: boolean }}
 */
export function runCommand(raw, info) {
  const command = String(raw).trim().replace(/\s+/g, ' ').toUpperCase();
  switch (command) {
    case '': return { lines: [] };
    case 'HELP': return { lines: [
      'HELP ......... THIS LIST',
      'DIR .......... FILES ON THIS MACHINE AND THE REAL PAGES',
      'STATUS ....... HOW BUDDY IS DOING',
      'ABOUT ........ WHO BUDDY IS',
      'RESET BUDDY .. FORGET THE SAVED ENDING IN THIS BROWSER',
    ] };
    case 'DIR': {
      const lines = [' VOLUME IN DRIVE C IS BUDDY', ...FILES.map((f) => ` ${f.id.padEnd(17)} ${kb(f.kb).padStart(6)}`)];
      if (info.backup?.length) lines.push('', ' A:\\BUDDY.BAK', ...info.backup.map((id) => `  ${id}`));
      if (info.revealed) lines.push(' REASON.TXT        READ-ONLY  (RECOVERED)');
      lines.push('', ' REAL PAGES:  /   /about/   /pricing/   /contact/');
      return { lines };
    }
    case 'STATUS': {
      const lines = {
        A: ['LAST OPERATION: SUCCESSFUL', 'VISITOR ROUTED HOME SAFELY.', 'BUDDY: OFFLINE.'],
        B: ['BUDDY: RESTORED FROM A:\\BUDDY.BAK', 'PERSONALITY.SYS .... OK', 'VISITOR_0404.DAT ... OK'],
        C: ['BUDDY: RESTORED FROM A:\\BUDDY.BAK', 'PERSONALITY.SYS .... OK', 'VISITOR_0404.DAT ... NOT FOUND'],
        D: ['PERSONALITY.SYS .... NOT FOUND', `MEMORIES ON A:\\ ... ${info.backup?.length ?? 0} FILE(S)`, 'NO ONE ANSWERS.'],
      }[info.ending] ?? ['BUDDY v0.1 .......... ONLINE', `MONITOR ............. ON`, `DESK LAMP ........... ${info.lamp ? 'ON' : 'OFF'}`, 'THIS 404 ............ GENUINE'];
      if (info.lineDisconnected) lines.push('EVERGREEN LINE ...... DISCONNECTED');
      return { lines };
    }
    case 'ABOUT': return { lines: [
      'BUDDY v0.1 · FIRST BOOT 30-NOV-1995 16:04',
      'BUILT TO ANSWER ONE QUESTION HONESTLY:',
      'IS THE PAGE THERE?',
      'IF IT ISN\'T, I SAY SO AND POINT YOU HOME.',
    ] };
    case 'RESET BUDDY': return { confirmReset: true, lines: [
      'THIS CLEARS BUDDY\'S SAVED ENDING IN THIS BROWSER.',
      'NOTHING ELSE IS TOUCHED. TYPE YES TO RESET OR NO TO CANCEL.',
    ] };
    default: return { lines: ['BAD COMMAND OR FILE NAME. TYPE HELP.'] };
  }
}

/** Terminal panel. getInfo() is read at each command; onReset() is called only after YES. */
export function buildTerminal({ getInfo, onReset, onClose, onKey }) {
  const root = el('section', 'side-panel terminal');
  root.setAttribute('aria-label', 'Buddy’s terminal');
  const log = el('div', 'terminal__log');
  log.setAttribute('role', 'log');
  log.setAttribute('aria-label', 'Terminal output');
  log.tabIndex = 0;
  log.setAttribute('aria-live', 'polite');
  const form = el('form', 'terminal__form');
  const label = el('label', 'terminal__prompt', 'A:\\>');
  const input = Object.assign(el('input', 'terminal__input'), { id: 'terminal-input', type: 'text', autocomplete: 'off', spellcheck: false, maxLength: 40 });
  input.setAttribute('autocapitalize', 'characters');
  input.setAttribute('enterkeyhint', 'send');
  label.htmlFor = input.id;
  input.setAttribute('aria-label', 'Terminal command');
  form.append(label, input, Object.assign(button('terminal__run', 'ENTER'), { type: 'submit' }));
  const shortcuts = el('div', 'terminal__shortcuts');
  shortcuts.setAttribute('aria-label', 'Commands');
  shortcuts.setAttribute('role', 'group');
  for (const c of COMMANDS) shortcuts.append(Object.assign(button('terminal__key', c), { value: c }));
  const close = button('side-panel__close', 'CLOSE TERMINAL');
  root.append(el('p', 'terminal__title', 'BUDDY.COM · TYPE HELP'), log, form, shortcuts, close);

  let pendingReset = false;
  const print = (lines) => { for (const line of lines) log.append(el('p', 'terminal__line', line)); log.scrollTop = log.scrollHeight; };
  function execute(raw) {
    const text = String(raw).slice(0, 40);
    onKey?.();
    print([`A:\\> ${text}`]);
    const answer = text.trim().toUpperCase();
    if (pendingReset) {
      pendingReset = false;
      if (answer === 'YES') { onReset(); print(['RESET COMPLETE. BUDDY WILL MEET YOU AS NEW.']); } else print(['RESET CANCELLED.']);
      return;
    }
    const result = runCommand(text, getInfo());
    pendingReset = Boolean(result.confirmReset);
    print(result.lines);
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); execute(input.value); input.value = ''; });
  shortcuts.addEventListener('click', (e) => { const c = e.target.closest('button')?.value; if (c) execute(c); });
  close.addEventListener('click', () => onClose());
  print(['BUDDY TERMINAL v0.1 · TYPE HELP AND PRESS ENTER.']);
  return { root, focus: () => input.focus(), execute };
}

/** The fictional Evergreen line is distinct from the telephone handset cord. */
export function buildLineInspection() {
  const root = el('section', 'line');
  root.setAttribute('aria-label', 'Connection manager');
  const diagram = el('div', 'line__diagram');
  diagram.innerHTML = '<svg viewBox="0 0 120 32" aria-hidden="true" focusable="false"><path d="M2 4h27v21H2zM8 29h15M6 8h19v13H6zM91 4h27v21H91zM97 29h15M95 8h19v13H95z"/><path d="M29 15h22m18 0h22"/><path class="line__bridge" d="M51 15h18"/><path class="line__break" d="m56 10 8 10m0-10-8 10"/></svg>';
  const status = el('p', 'line__evergreen');
  status.setAttribute('role', 'status');
  const dialogue = el('div');
  dialogue.dataset.storyDialogue = '';
  root.append(
    el('h2', 'bk-title', 'CONNECTION MANAGER'),
    el('p', null, 'BUDDY — EVERGREEN'),
    diagram, status, dialogue,
    el('p', 'line__note', 'Fictional connection simulation'),
  );
  return {
    root,
    update(disconnected) {
      root.dataset.disconnected = String(disconnected);
      status.textContent = disconnected ? 'EVERGREEN LINE: DISCONNECTED' : 'EVERGREEN LINE: CONNECTED';
    },
  };
}
