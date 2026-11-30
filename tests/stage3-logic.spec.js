import { expect, test } from '@playwright/test';
import {
  CAPACITY_KB, FILES, assess, resolveEnding, isValidRecord, makeRecord, readOutcome, writeOutcome, clearOutcome, STORAGE_KEY,
} from '../site/assets/js/backup.js';

// Pure rules, no browser: every one of the 64 subsets of the six frozen files.
const subsets = [...Array(64).keys()].map((mask) => FILES.filter((_, i) => mask & (1 << i)).map((f) => f.id));
const memoryStore = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };

test('frozen inventory: six files, 1,440 KB disk, 2,080 KB total', () => {
  expect(CAPACITY_KB).toBe(1440);
  expect(FILES.map((f) => [f.id, f.kb])).toEqual([
    ['PERSONALITY.SYS', 400], ['FIRST_OWNER.BMP', 480], ['FIRST_BOOT.LOG', 160],
    ['DIALUP.WAV', 320], ['JOKES.TXT', 80], ['VISITOR_0404.DAT', 640],
  ]);
  expect(assess(FILES.map((f) => f.id)).usedKb).toBe(2080);
  expect(Object.isFrozen(FILES[0])).toBe(true);
});

test('the intentional trade-off: personality + visitor fits, adding the owner overflows by 80 KB', () => {
  expect(assess(['PERSONALITY.SYS', 'VISITOR_0404.DAT'])).toMatchObject({ usedKb: 1040, freeKb: 400, valid: true });
  expect(assess(['PERSONALITY.SYS', 'VISITOR_0404.DAT', 'FIRST_OWNER.BMP'])).toMatchObject({ usedKb: 1520, overKb: 80, valid: false });
  expect(assess(['PERSONALITY.SYS', 'VISITOR_0404.DAT', 'DIALUP.WAV', 'JOKES.TXT'])).toMatchObject({ usedKb: 1440, freeKb: 0, valid: true });
  expect(assess([])).toMatchObject({ usedKb: 0, empty: true, valid: false });
});

test('all 64 combinations: valid nonempty backups resolve to exactly one of B, C, D by the frozen matrix', () => {
  let counts = { B: 0, C: 0, D: 0, invalid: 0 };
  for (const ids of subsets) {
    const used = ids.reduce((n, id) => n + FILES.find((f) => f.id === id).kb, 0);
    const ending = resolveEnding(ids);
    if (ids.length === 0 || used > 1440) { expect(ending).toBeNull(); counts.invalid++; continue; }
    const expected = !ids.includes('PERSONALITY.SYS') ? 'D' : ids.includes('VISITOR_0404.DAT') ? 'B' : 'C';
    expect(ending).toBe(expected);
    counts[ending]++;
    expect(isValidRecord(makeRecord(ending, ids))).toBe(true);
  }
  expect(Object.values(counts).reduce((a, b) => a + b)).toBe(64);
  expect(counts.invalid).toBeGreaterThan(1); // empty + every overflow
  expect(resolveEnding(['PERSONALITY.SYS', 'VISITOR_0404.DAT', 'FIRST_OWNER.BMP'])).toBeNull();
});

test('records: validation, malformed and blocked storage never throw, clear touches only our key', () => {
  const s = memoryStore();
  s.setItem('unrelated', 'keep');
  expect(readOutcome(s)).toBeNull();
  writeOutcome(s, makeRecord('B', ['PERSONALITY.SYS', 'VISITOR_0404.DAT']));
  expect(readOutcome(s)).toMatchObject({ completedEnding: 'B', hasCompletedRescue: true });
  for (const bad of ['{', '"x"', JSON.stringify({ schemaVersion: 2, completedEnding: 'B' }),
    JSON.stringify({ ...makeRecord('B', ['PERSONALITY.SYS', 'VISITOR_0404.DAT']), completedEnding: 'C' }),
    JSON.stringify({ ...makeRecord('C', ['PERSONALITY.SYS']), selectedMemoryIds: ['PERSONALITY.SYS', 'FIRST_OWNER.BMP', 'VISITOR_0404.DAT', 'JOKES.TXT'] }),
    JSON.stringify({ ...makeRecord('A'), selectedMemoryIds: ['JOKES.TXT'] })]) {
    s.setItem(STORAGE_KEY, bad);
    expect(readOutcome(s)).toBeNull();
    expect(s.getItem(STORAGE_KEY)).toBeNull();
  }
  expect(makeRecord('A')).toEqual({ schemaVersion: 1, completedEnding: 'A', selectedMemoryIds: [], hasCompletedRescue: false });
  writeOutcome(s, makeRecord('A'));
  clearOutcome(s);
  expect([...s.m.keys()]).toEqual(['unrelated']);
  const blocked = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() { throw new Error('denied'); } };
  expect(readOutcome(blocked)).toBeNull();
  expect(writeOutcome(blocked, makeRecord('A'))).toBe(false);
  expect(clearOutcome(blocked)).toBe(false);
  expect(readOutcome(null)).toBeNull();
});
