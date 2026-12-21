/**
 * Pure merge logic for syncing IDEAL data between devices through one shared
 * file (in OneDrive). No browser or network code here, so it can be tested alone.
 *
 * Every record has an `id`. Next to the data, each device keeps metadata per record:
 *   u = time (ms) the record was last changed on any device
 *   d = 1 when the record was deleted (a "tombstone", so deletions also sync)
 *   s = the `u` value at the last successful sync on THIS device (local only)
 *
 * A record changed on only one side since the last sync simply wins.
 * If the same record changed on both sides, the newer change wins and the other
 * version is kept in a conflict list, so nothing is lost and it can be restored.
 */

export type RecordMeta = { u: number; d?: 1; s?: number };
export type MetaMap = Record<string, Record<string, RecordMeta>>;
export type AnyRecord = { id: string; [k: string]: unknown };

export interface SyncSnapshot {
  collections: Record<string, AnyRecord[]>;
  meta: MetaMap;
  /** Simple string lists (custom categories etc.), merged as a union. */
  lists: Record<string, string[]>;
}

export interface RemoteFile extends SyncSnapshot {
  format: 'ideal_sync_v1';
  savedAt: string;
  savedBy: string;
}

export interface ConflictEntry {
  collection: string;
  id: string;
  /** The version that was replaced (null if the losing side had deleted it). */
  lostRecord: AnyRecord | null;
  /** True if the winning side deleted the record. */
  winnerDeleted: boolean;
  lostChangedAt: number;
  keptChangedAt: number;
  detectedAt: number;
}

export interface MergeResult {
  /** What this device should store after the sync (meta includes `s`). */
  local: SyncSnapshot;
  /** What to write to OneDrive (no local-only fields, no file contents). */
  remote: SyncSnapshot;
  conflicts: ConflictEntry[];
  localChanged: boolean;
  remoteChanged: boolean;
}

/** Fields that only make sense on this device and never go to OneDrive. */
const LOCAL_ONLY_FIELDS = ['dataUrl'];

export function stripLocalOnly(rec: AnyRecord): AnyRecord {
  let copy: AnyRecord | null = null;
  for (const f of LOCAL_ONLY_FIELDS) {
    if (f in rec) {
      if (!copy) copy = { ...rec };
      delete copy[f];
    }
  }
  return copy || rec;
}

/** Stable JSON (sorted keys) so the same record always compares equal. */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
  const obj = value as Record<string, unknown>;
  return (
    '{' +
    Object.keys(obj)
      .filter((k) => obj[k] !== undefined)
      .sort()
      .map((k) => JSON.stringify(k) + ':' + stableStringify(obj[k]))
      .join(',') +
    '}'
  );
}

/** Order-independent fingerprint of a collection (and optionally its metadata). */
function contentKey(recs: AnyRecord[], meta: Record<string, RecordMeta> | null): string {
  const sorted = recs.filter((r) => r && r.id).slice().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const m: Record<string, { u: number; d?: 1 }> = {};
  if (meta) for (const [id, v] of Object.entries(meta)) m[id] = v.d ? { u: v.u, d: 1 } : { u: v.u };
  return stableStringify({ r: sorted, m: meta ? m : null });
}

const sameContent = (a: AnyRecord, b: AnyRecord) =>
  stableStringify(stripLocalOnly(a)) === stableStringify(stripLocalOnly(b));

type Side = { rec?: AnyRecord; meta?: RecordMeta };

function state(side: Side): 'present' | 'deleted' | 'unknown' {
  if (side.rec) return 'present';
  if (side.meta?.d) return 'deleted';
  return 'unknown';
}

export function mergeSnapshots(
  local: SyncSnapshot,
  remote: SyncSnapshot | null,
  collectionKeys: string[],
  listKeys: string[],
  now: number = Date.now()
): MergeResult {
  const conflicts: ConflictEntry[] = [];
  let localChanged = false;
  let remoteChanged = remote === null;

  const outLocal: SyncSnapshot = { collections: {}, meta: {}, lists: {} };
  const outRemote: SyncSnapshot = { collections: {}, meta: {}, lists: {} };

  for (const key of collectionKeys) {
    const lRecs = local.collections[key] || [];
    const rRecs = remote?.collections[key] || [];
    const lMeta = local.meta[key] || {};
    const rMeta = remote?.meta[key] || {};
    const lById = new Map(lRecs.filter((r) => r && r.id).map((r) => [r.id, r]));
    const rById = new Map(rRecs.filter((r) => r && r.id).map((r) => [r.id, r]));

    // Keep the local order first (so lists do not jump around), then new remote ids.
    const ids: string[] = [];
    const seen = new Set<string>();
    const add = (id: string) => {
      if (!seen.has(id)) {
        seen.add(id);
        ids.push(id);
      }
    };
    lRecs.forEach((r) => r && r.id && add(r.id));
    rRecs.forEach((r) => r && r.id && add(r.id));
    Object.keys(lMeta).forEach(add);
    Object.keys(rMeta).forEach(add);

    const recsLocal: AnyRecord[] = [];
    const recsRemote: AnyRecord[] = [];
    const metaLocal: Record<string, RecordMeta> = {};
    const metaRemote: Record<string, RecordMeta> = {};

    for (const id of ids) {
      const L: Side = { rec: lById.get(id), meta: lMeta[id] };
      const R: Side = { rec: rById.get(id), meta: rMeta[id] };
      const lState = state(L);
      const rState = state(R);
      const lu = L.meta?.u ?? 0;
      const ru = R.meta?.u ?? 0;
      const base = L.meta?.s ?? 0;

      let winner: Side;
      let winnerU: number;

      if (rState === 'unknown') {
        winner = L;
        winnerU = lu;
      } else if (lState === 'unknown') {
        winner = R;
        winnerU = ru;
      } else if (
        (lState === 'deleted' && rState === 'deleted') ||
        (lState === 'present' && rState === 'present' && sameContent(L.rec!, R.rec!))
      ) {
        winner = L;
        winnerU = Math.max(lu, ru);
      } else {
        const localEdited = lu > base;
        const remoteEdited = ru > base;
        const localWins = localEdited && remoteEdited ? lu > ru : localEdited ? true : remoteEdited ? false : lu >= ru;
        winner = localWins ? L : R;
        const loser = localWins ? R : L;
        winnerU = localWins ? lu : ru;
        if (localEdited && remoteEdited && loser.rec) {
          conflicts.push({
            collection: key,
            id,
            lostRecord: stripLocalOnly(loser.rec),
            winnerDeleted: !winner.rec,
            lostChangedAt: localWins ? ru : lu,
            keptChangedAt: winnerU,
            detectedAt: now,
          });
        }
      }

      if (winner.rec) {
        let rec = winner.rec;
        // A record that came from OneDrive has no file contents: keep the copy
        // this device already has, if it is the same document.
        if (winner === R && L.rec && typeof L.rec.dataUrl === 'string' && !('dataUrl' in rec)) {
          rec = { ...rec, dataUrl: L.rec.dataUrl };
        }
        recsLocal.push(rec);
        recsRemote.push(stripLocalOnly(rec));
        metaLocal[id] = { u: winnerU, s: winnerU };
        metaRemote[id] = { u: winnerU };
      } else {
        // Deleted: keep the tombstone so the deletion reaches every device.
        metaLocal[id] = { u: winnerU, d: 1, s: winnerU };
        metaRemote[id] = { u: winnerU, d: 1 };
      }
    }

    if (contentKey(lRecs, null) !== contentKey(recsLocal, null)) localChanged = true;
    if (!remote || contentKey(rRecs, rMeta) !== contentKey(recsRemote, metaRemote)) remoteChanged = true;

    outLocal.collections[key] = recsLocal;
    outLocal.meta[key] = metaLocal;
    outRemote.collections[key] = recsRemote;
    outRemote.meta[key] = metaRemote;
  }

  for (const key of listKeys) {
    const l = local.lists[key] || [];
    const r = remote?.lists[key] || [];
    const union = [...l];
    for (const item of r) if (!union.includes(item)) union.push(item);
    if (union.length !== l.length) localChanged = true;
    if (union.length !== r.length) remoteChanged = true;
    outLocal.lists[key] = union;
    outRemote.lists[key] = union;
  }

  return { local: outLocal, remote: outRemote, conflicts, localChanged, remoteChanged };
}

/**
 * Compares the old and new list of records of one collection on this device and
 * stamps the metadata of what changed. Called on every local save.
 */
export function trackLocalChanges(
  oldRecs: AnyRecord[],
  newRecs: AnyRecord[],
  meta: Record<string, RecordMeta>,
  now: number,
  options: { recordDeletes: boolean } = { recordDeletes: true }
): { meta: Record<string, RecordMeta>; changed: boolean } {
  const out = { ...meta };
  let changed = false;
  const oldById = new Map(oldRecs.filter((r) => r && r.id).map((r) => [r.id, r]));
  const newIds = new Set<string>();
  for (const rec of newRecs) {
    if (!rec || !rec.id) continue;
    newIds.add(rec.id);
    const prev = oldById.get(rec.id);
    if (!prev || !sameContent(prev, rec) || out[rec.id]?.d) {
      out[rec.id] = { ...out[rec.id], u: Math.max(now, (out[rec.id]?.u ?? 0) + 1) };
      delete out[rec.id].d;
      changed = true;
    }
  }
  if (options.recordDeletes) {
    for (const id of oldById.keys()) {
      if (!newIds.has(id)) {
        out[id] = { ...out[id], u: Math.max(now, (out[id]?.u ?? 0) + 1), d: 1 };
        changed = true;
      }
    }
  }
  return { meta: out, changed };
}

/** Removes tombstones older than `maxAgeMs` that both sides already know. */
export function pruneTombstones(meta: MetaMap, now: number, maxAgeMs = 180 * 24 * 3600 * 1000): MetaMap {
  const out: MetaMap = {};
  for (const [key, m] of Object.entries(meta)) {
    out[key] = {};
    for (const [id, v] of Object.entries(m)) {
      if (v.d && now - v.u > maxAgeMs) continue;
      out[key][id] = v;
    }
  }
  return out;
}
