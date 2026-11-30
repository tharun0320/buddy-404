// Stage 3 — pure rescue rules: the frozen floppy inventory, capacity checks, ending resolution and
// the small versioned outcome record. No DOM here, so every rule can be tested in Node.

export const CAPACITY_KB = 1440;
export const FILES = Object.freeze([
  { id: 'PERSONALITY.SYS', kb: 400 },
  { id: 'FIRST_OWNER.BMP', kb: 480 },
  { id: 'FIRST_BOOT.LOG', kb: 160 },
  { id: 'DIALUP.WAV', kb: 320 },
  { id: 'JOKES.TXT', kb: 80 },
  { id: 'VISITOR_0404.DAT', kb: 640 },
].map(Object.freeze)); // 2,080 KB in total: the visitor cannot save everything

const SIZE = new Map(FILES.map((f) => [f.id, f.kb]));
export const ENDINGS = Object.freeze(['A', 'B', 'C', 'D']);

/** Capacity status for a selection (unknown ids are ignored; duplicates count once). */
export function assess(ids) {
  const chosen = FILES.filter((f) => ids.includes(f.id)).map((f) => f.id);
  const usedKb = chosen.reduce((sum, id) => sum + SIZE.get(id), 0);
  return {
    ids: chosen,
    usedKb,
    freeKb: CAPACITY_KB - usedKb,
    overKb: Math.max(0, usedKb - CAPACITY_KB),
    empty: chosen.length === 0,
    valid: chosen.length > 0 && usedKb <= CAPACITY_KB,
    missingPersonality: !chosen.includes('PERSONALITY.SYS'),
  };
}

/** Frozen ending matrix (docs/STORY.md §4). Only a valid backup resolves; A is a departure, not a backup. */
export function resolveEnding(ids) {
  const s = assess(ids);
  if (!s.valid) return null;
  if (s.missingPersonality) return 'D';
  return s.ids.includes('VISITOR_0404.DAT') ? 'B' : 'C';
}

// ---- outcome record (localStorage; fictional progress only) ----
export const STORAGE_KEY = 'buddy404.outcome';
export const SCHEMA_VERSION = 1;

// Optional since Stage 4: the fictional REASON.TXT times of a committed backup, and whether it was read.
const validLog = (l) => l && [l.intervention, l.arrival, l.trace].every(Number.isFinite) && l.intervention === l.arrival - 1000 && l.trace >= l.arrival;

export function isValidRecord(r) {
  if (!r || typeof r !== 'object' || r.schemaVersion !== SCHEMA_VERSION || !ENDINGS.includes(r.completedEnding)) return false;
  if ('log' in r && (r.completedEnding === 'A' || !validLog(r.log))) return false;
  if ('revealed' in r && typeof r.revealed !== 'boolean') return false;
  if (!Array.isArray(r.selectedMemoryIds) || typeof r.hasCompletedRescue !== 'boolean') return false;
  if (r.completedEnding === 'A') return r.selectedMemoryIds.length === 0 && r.hasCompletedRescue === false;
  return r.hasCompletedRescue === true && resolveEnding(r.selectedMemoryIds) === r.completedEnding
    && r.selectedMemoryIds.every((id) => SIZE.has(id)) && new Set(r.selectedMemoryIds).size === r.selectedMemoryIds.length;
}

export function makeRecord(ending, ids = [], log = null) {
  const record = { schemaVersion: SCHEMA_VERSION, completedEnding: ending, selectedMemoryIds: ending === 'A' ? [] : assess(ids).ids, hasCompletedRescue: ending !== 'A' };
  if (log && ending !== 'A') Object.assign(record, { log: { intervention: log.intervention, arrival: log.arrival, trace: log.trace }, revealed: false });
  return record;
}

/** Never throws: blocked or malformed storage simply means "no saved outcome". */
export function readOutcome(storage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (raw == null) return null;
    let record = null;
    try { record = JSON.parse(raw); } catch { /* malformed: dropped below */ }
    if (isValidRecord(record)) return record;
    storage.removeItem(STORAGE_KEY); // our own key only
  } catch { /* unavailable storage */ }
  return null;
}
export function writeOutcome(storage, record) {
  try { storage?.setItem(STORAGE_KEY, JSON.stringify(record)); return true; } catch { return false; }
}
export function clearOutcome(storage) {
  try { storage?.removeItem(STORAGE_KEY); return true; } catch { return false; }
}
