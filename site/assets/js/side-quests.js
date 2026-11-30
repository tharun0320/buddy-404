// Stage 4 / 5.2 — optional side quests: Buddy's five-command terminal and the Evergreen line inspection.
import { FILES } from './backup.js';
import { t as i18nT } from './i18n.js';

export const COMMANDS = Object.freeze(['HELP', 'DIR', 'STATUS', 'ABOUT', 'RESET BUDDY']);
const kb = (n) => `${n.toLocaleString('en-US')} KB`;
const el = (tag, className, text) => Object.assign(document.createElement(tag), className ? { className } : {}, text != null ? { textContent: text } : {});
const button = (className, text) => Object.assign(el('button', className, text), { type: 'button' });
const defaultT = (key, vars) => i18nT(key, 'en', vars);

/**
 * Pure command interpreter. `info` describes the current fictional state; nothing here can reveal
 * REASON.TXT unless the visitor already reached it (info.revealed).
 * Command syntax (HELP, DIR, STATUS, ABOUT, RESET BUDDY, YES, NO) stays unchanged across locales.
 * @returns {{ lines: string[], confirmReset?: boolean }}
 */
export function runCommand(raw, info, translate = defaultT) {
  const command = String(raw).trim().replace(/\s+/g, ' ').toUpperCase();
  switch (command) {
    case '': return { lines: [] };
    case 'HELP': return { lines: [
      translate('termHelp1'),
      translate('termHelp2'),
      translate('termHelp3'),
      translate('termHelp4'),
      translate('termHelp5'),
    ] };
    case 'DIR': {
      const lines = [translate('termDirVol'), ...FILES.map((f) => ` ${f.id.padEnd(17)} ${kb(f.kb).padStart(6)}`)];
      if (info.backup?.length) lines.push('', ' A:\\BUDDY.BAK', ...info.backup.map((id) => `  ${id}`));
      if (info.revealed) lines.push(translate('termDirReason'));
      lines.push('', translate('termDirReal'));
      return { lines };
    }
    case 'STATUS': {
      const lines = {
        A: [translate('termStatusA1'), translate('termStatusA2'), translate('termStatusA3')],
        B: [translate('termStatusB1'), translate('termStatusB2'), translate('termStatusB3')],
        C: [translate('termStatusB1'), translate('termStatusB2'), translate('termStatusC3')],
        D: [translate('termStatusD1'), translate('termStatusD2', { count: info.backup?.length ?? 0 }), translate('termStatusD3')],
      }[info.ending] ?? [
        translate('termStatusOnline'),
        translate('termStatusMonitor'),
        translate('termStatusLamp', { state: translate(info.lamp ? 'stateOn' : 'stateOff') }),
        translate(info.isHome ? 'termStatusHome' : 'termStatus404'),
      ];
      if (info.lineDisconnected) lines.push(translate('termStatusDisconnected'));
      return { lines };
    }
    case 'ABOUT': return { lines: [
      translate('termAbout1'),
      translate('termAbout2'),
      translate('termAbout3'),
      translate('termAbout4'),
    ] };
    case 'RESET BUDDY': return { confirmReset: true, lines: [
      translate('termResetAsk1'),
      translate('termResetAsk2'),
    ] };
    default: return { lines: [translate('termBadCmd')] };
  }
}

/** Terminal panel. getInfo() is read at each command; onReset() is called only after YES. */
export function buildTerminal({ getInfo, onReset, onClose, onKey, translate = defaultT }) {
  let tr = translate;
  const root = el('section', 'side-panel terminal');
  const titleEl = el('p', 'terminal__title');
  const log = el('div', 'terminal__log');
  log.setAttribute('role', 'log');
  log.tabIndex = 0;
  log.setAttribute('aria-live', 'polite');
  const form = el('form', 'terminal__form');
  const label = el('label', 'terminal__prompt', 'A:\\>');
  const input = Object.assign(el('input', 'terminal__input'), { id: 'terminal-input', type: 'text', autocomplete: 'off', spellcheck: false, maxLength: 40 });
  input.setAttribute('autocapitalize', 'characters');
  input.setAttribute('enterkeyhint', 'send');
  label.htmlFor = input.id;
  const runBtn = Object.assign(button('terminal__run', ''), { type: 'submit' });
  form.append(label, input, runBtn);
  const shortcuts = el('div', 'terminal__shortcuts');
  shortcuts.setAttribute('role', 'group');
  for (const c of COMMANDS) shortcuts.append(Object.assign(button('terminal__key', c), { value: c }));
  const close = button('side-panel__close', '');
  root.append(titleEl, log, form, shortcuts, close);

  function applyStatic() {
    root.setAttribute('aria-label', tr('termAria'));
    titleEl.textContent = tr('termTitle');
    log.setAttribute('aria-label', tr('termLogAria'));
    input.setAttribute('aria-label', tr('termInputAria'));
    runBtn.textContent = tr('termEnter');
    shortcuts.setAttribute('aria-label', tr('termShortcutsAria'));
    close.textContent = tr('termClose');
  }

  let pendingReset = false;
  const print = (lines) => { for (const line of lines) log.append(el('p', 'terminal__line', line)); log.scrollTop = log.scrollHeight; };
  function execute(raw, { cue = 'enter' } = {}) {
    const text = String(raw).slice(0, 40);
    if (cue) onKey?.(cue);
    print([`A:\\> ${text}`]);
    const answer = text.trim().toUpperCase();
    if (pendingReset) {
      pendingReset = false;
      if (answer === 'YES') { onReset(); print([tr('termResetDone')]); } else print([tr('termResetCancel')]);
      return;
    }
    const result = runCommand(text, getInfo(), tr);
    pendingReset = Boolean(result.confirmReset);
    print(result.lines);
  }
  input.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace') onKey?.('backspace');
    else if (e.key.length === 1) onKey?.('key');
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); execute(input.value, { cue: 'enter' }); input.value = ''; });
  shortcuts.addEventListener('click', (e) => { const c = e.target.closest('button')?.value; if (c) execute(c, { cue: 'click' }); });
  close.addEventListener('click', () => onClose());

  applyStatic();
  const bannerEl = el('p', 'terminal__line', tr('termBanner'));
  log.append(bannerEl);

  return {
    root,
    focus: () => input.focus(),
    execute,
    localize(nextTranslate) {
      tr = nextTranslate;
      applyStatic();
      bannerEl.textContent = tr('termBanner');
    },
  };
}

/** The fictional Evergreen line is distinct from the telephone handset cord. */
export function buildLineInspection(translate = defaultT) {
  let tr = translate;
  let lastDisconnected = false;
  const root = el('section', 'line');
  const titleEl = el('h2', 'bk-title');
  const peersEl = el('p', null);
  const diagram = el('div', 'line__diagram');
  diagram.innerHTML = '<svg viewBox="0 0 120 32" aria-hidden="true" focusable="false"><path d="M2 4h27v21H2zM8 29h15M6 8h19v13H6zM91 4h27v21H91zM97 29h15M95 8h19v13H95z"/><path d="M29 15h22m18 0h22"/><path class="line__bridge" d="M51 15h18"/><path class="line__break" d="m56 10 8 10m0-10-8 10"/></svg>';
  const status = el('p', 'line__evergreen');
  status.setAttribute('role', 'status');
  const dialogue = el('div');
  dialogue.dataset.storyDialogue = '';
  const noteEl = el('p', 'line__note');
  root.append(titleEl, peersEl, diagram, status, dialogue, noteEl);

  function applyStatic() {
    root.setAttribute('aria-label', tr('s12Aria'));
    titleEl.textContent = tr('s12Title');
    peersEl.textContent = tr('s12Peers');
    noteEl.textContent = tr('s12Note');
  }
  function update(disconnected) {
    lastDisconnected = disconnected;
    root.dataset.disconnected = String(disconnected);
    status.textContent = tr(disconnected ? 's12Disconnected' : 's12Connected');
  }
  applyStatic();
  return {
    root,
    update,
    localize(nextTranslate) {
      tr = nextTranslate;
      applyStatic();
      update(lastDisconnected);
    },
  };
}
