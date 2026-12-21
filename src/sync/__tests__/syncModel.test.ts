import { describe, it, expect } from 'vitest';
import { mergeSnapshots, trackLocalChanges, SyncSnapshot, RecordMeta } from '../syncModel';

const K = ['contracts'];
const L: string[] = ['cats'];

function snap(recs: any[], meta: Record<string, RecordMeta> = {}, lists: string[] = []): SyncSnapshot {
  return { collections: { contracts: recs }, meta: { contracts: meta }, lists: { cats: lists } };
}

describe('mergeSnapshots', () => {
  it('first sync of a new device takes everything from OneDrive', () => {
    const remote = snap([{ id: 'a', v: 1 }], { a: { u: 10 } });
    const r = mergeSnapshots(snap([]), remote, K, L, 100);
    expect(r.local.collections.contracts).toEqual([{ id: 'a', v: 1 }]);
    expect(r.localChanged).toBe(true);
    expect(r.remoteChanged).toBe(false);
  });

  it('existing data on two devices is combined, not replaced', () => {
    const local = snap([{ id: 'phone', v: 1 }]);
    const remote = snap([{ id: 'pc', v: 2 }], { pc: { u: 10 } });
    const r = mergeSnapshots(local, remote, K, L, 100);
    expect(r.local.collections.contracts.map((x) => x.id).sort()).toEqual(['pc', 'phone']);
    expect(r.remote.collections.contracts.map((x) => x.id).sort()).toEqual(['pc', 'phone']);
    expect(r.conflicts).toHaveLength(0);
  });

  it('a change made on one device reaches the other without a conflict', () => {
    // both synced at u=10; the PC changed it at u=20
    const local = snap([{ id: 'a', v: 1 }], { a: { u: 10, s: 10 } });
    const remote = snap([{ id: 'a', v: 2 }], { a: { u: 20 } });
    const r = mergeSnapshots(local, remote, K, L, 100);
    expect(r.local.collections.contracts[0]).toEqual({ id: 'a', v: 2 });
    expect(r.conflicts).toHaveLength(0);
  });

  it('a local edit is kept and uploaded', () => {
    const local = snap([{ id: 'a', v: 3 }], { a: { u: 30, s: 10 } });
    const remote = snap([{ id: 'a', v: 1 }], { a: { u: 10 } });
    const r = mergeSnapshots(local, remote, K, L, 100);
    expect(r.remote.collections.contracts[0]).toEqual({ id: 'a', v: 3 });
    expect(r.remoteChanged).toBe(true);
    expect(r.localChanged).toBe(false);
  });

  it('the same record edited on both devices: newer wins, older is kept as a conflict', () => {
    const local = snap([{ id: 'a', v: 'phone' }], { a: { u: 30, s: 10 } });
    const remote = snap([{ id: 'a', v: 'pc' }], { a: { u: 25 } });
    const r = mergeSnapshots(local, remote, K, L, 100);
    expect(r.local.collections.contracts[0].v).toBe('phone');
    expect(r.conflicts).toHaveLength(1);
    expect(r.conflicts[0].lostRecord).toEqual({ id: 'a', v: 'pc' });
  });

  it('a deletion reaches the other device', () => {
    const local = snap([{ id: 'a', v: 1 }], { a: { u: 10, s: 10 } });
    const remote = snap([], { a: { u: 20, d: 1 } });
    const r = mergeSnapshots(local, remote, K, L, 100);
    expect(r.local.collections.contracts).toEqual([]);
    expect(r.local.meta.contracts.a.d).toBe(1);
  });

  it('deleted on one device but edited later on the other: the edit wins and the record stays', () => {
    const local = snap([{ id: 'a', v: 'edited' }], { a: { u: 40, s: 10 } });
    const remote = snap([], { a: { u: 20, d: 1 } });
    const r = mergeSnapshots(local, remote, K, L, 100);
    expect(r.local.collections.contracts[0].v).toBe('edited');
    expect(r.remote.collections.contracts[0].v).toBe('edited');
  });

  it('edited, then deleted later on the other device: the deleted version is kept as a conflict', () => {
    const local = snap([{ id: 'a', v: 'edited' }], { a: { u: 20, s: 10 } });
    const remote = snap([], { a: { u: 40, d: 1 } });
    const r = mergeSnapshots(local, remote, K, L, 100);
    expect(r.local.collections.contracts).toEqual([]);
    expect(r.conflicts[0].winnerDeleted).toBe(true);
    expect(r.conflicts[0].lostRecord).toEqual({ id: 'a', v: 'edited' });
  });

  it('file contents never go to OneDrive, and the local copy is kept', () => {
    const local = snap([{ id: 'd', title: 'x', dataUrl: 'data:abc' }], { d: { u: 10, s: 10 } });
    const remote = snap([{ id: 'd', title: 'y' }], { d: { u: 20 } });
    const r = mergeSnapshots(local, remote, K, L, 100);
    expect(r.local.collections.contracts[0]).toEqual({ id: 'd', title: 'y', dataUrl: 'data:abc' });
    expect('dataUrl' in r.remote.collections.contracts[0]).toBe(false);
  });

  it('records that came back after a local reset are taken from OneDrive', () => {
    const local = snap([], { a: { u: 10, s: 10 } }); // no tombstone: local was wiped, not deleted
    const remote = snap([{ id: 'a', v: 1 }], { a: { u: 10 } });
    const r = mergeSnapshots(local, remote, K, L, 100);
    expect(r.local.collections.contracts).toEqual([{ id: 'a', v: 1 }]);
  });

  it('custom lists are combined', () => {
    const r = mergeSnapshots(snap([], {}, ['x']), snap([], {}, ['y']), K, L, 100);
    expect(r.local.lists.cats).toEqual(['x', 'y']);
  });

  it('nothing to do when both sides are the same', () => {
    const local = snap([{ id: 'a', v: 1 }], { a: { u: 10, s: 10 } });
    const remote = snap([{ id: 'a', v: 1 }], { a: { u: 10 } });
    const r = mergeSnapshots(local, remote, K, L, 100);
    expect(r.localChanged).toBe(false);
    expect(r.remoteChanged).toBe(false);
  });
});

describe('trackLocalChanges', () => {
  it('stamps new, changed and deleted records', () => {
    const r = trackLocalChanges([{ id: 'a', v: 1 }, { id: 'b' }], [{ id: 'a', v: 2 }, { id: 'c' }], { b: { u: 5, s: 5 } }, 100);
    expect(r.meta.a.u).toBe(100);
    expect(r.meta.c.u).toBe(100);
    expect(r.meta.b).toEqual({ u: 100, s: 5, d: 1 });
  });

  it('does not stamp unchanged records', () => {
    const r = trackLocalChanges([{ id: 'a', v: 1 }], [{ id: 'a', v: 1 }], { a: { u: 5, s: 5 } }, 100);
    expect(r.changed).toBe(false);
    expect(r.meta.a.u).toBe(5);
  });

  it('can skip recording deletions (used when restoring a backup)', () => {
    const r = trackLocalChanges([{ id: 'a' }], [], {}, 100, { recordDeletes: false });
    expect(r.meta.a).toBeUndefined();
  });
});
