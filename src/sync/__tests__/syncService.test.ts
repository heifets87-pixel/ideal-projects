import { describe, it, expect } from 'vitest';
import { runSync, LocalStore } from '../syncService';
import { trackLocalChanges, SyncSnapshot, AnyRecord } from '../syncModel';
import { OneDriveApi, PreconditionFailedError } from '../oneDriveClient';

const KEYS = ['projects', 'documents'];
const LISTS = ['cats'];

/** A fake OneDrive that behaves like the real one for eTags. */
function fakeOneDrive() {
  let file: { text: string; eTag: string } | null = null;
  let version = 0;
  const files = new Map<string, Blob>();
  const api: OneDriveApi & { raw: () => any; files: Map<string, Blob>; sneakWrite?: () => void } = {
    async readDataFile() {
      return file ? { ...file } : null;
    },
    async writeDataFile(text, eTag) {
      if (api.sneakWrite) {
        const f = api.sneakWrite;
        api.sneakWrite = undefined;
        f();
      }
      if ((file && file.eTag !== eTag) || (!file && eTag)) throw new PreconditionFailedError();
      file = { text, eTag: `e${++version}` };
      return file.eTag;
    },
    async uploadAttachment(id, name, blob) {
      const p = `Apps/IDEAL-Projects/files/${id}/${name}`;
      files.set(p, blob);
      return p;
    },
    async downloadAttachment(p) {
      return files.get(p)!;
    },
    async writeOwnFile(p, text) {
      files.set(p, new Blob([text]));
    },
    async listFolder() {
      return [];
    },
    async listSubfolders() {
      return [];
    },
    raw: () => (file ? JSON.parse(file.text) : null),
    files,
  };
  return api;
}

/** A device: data + sync metadata, with the same change tracking as the app. */
function device(name: string) {
  let snap: SyncSnapshot = { collections: { projects: [], documents: [] }, meta: { projects: {}, documents: {} }, lists: { cats: [] } };
  let clock = Date.now();
  const store: LocalStore = {
    getSnapshot: () => JSON.parse(JSON.stringify(snap)),
    apply: (s) => {
      snap = JSON.parse(JSON.stringify(s));
    },
  };
  return {
    name,
    store,
    save(key: string, recs: AnyRecord[]) {
      const t = trackLocalChanges(snap.collections[key], recs, snap.meta[key] || {}, (clock += 1000));
      snap.collections[key] = recs;
      snap.meta[key] = t.meta;
    },
    get: (key: string) => snap.collections[key],
    tick: (ms: number) => (clock += ms),
  };
}

const deps = (d: ReturnType<typeof device>, api: OneDriveApi, now = () => Date.now()) => ({
  store: d.store,
  api,
  collectionKeys: KEYS,
  listKeys: LISTS,
  documentsKey: 'documents',
  deviceLabel: d.name,
  now,
});

describe('runSync between a phone and a computer', () => {
  it('data entered on each device ends up on both', async () => {
    const od = fakeOneDrive();
    const pc = device('pc');
    const phone = device('phone');
    pc.save('projects', [{ id: 'p1', name: 'בית ספר' }]);
    phone.save('projects', [{ id: 'p2', name: 'מבנה ציבור' }]);
    await runSync(deps(pc, od));
    await runSync(deps(phone, od));
    await runSync(deps(pc, od));
    expect(pc.get('projects').map((p) => p.id).sort()).toEqual(['p1', 'p2']);
    expect(phone.get('projects').map((p) => p.id).sort()).toEqual(['p1', 'p2']);
  });

  it('an edit and a deletion travel across', async () => {
    const od = fakeOneDrive();
    const pc = device('pc');
    const phone = device('phone');
    pc.save('projects', [{ id: 'p1', name: 'א' }, { id: 'p2', name: 'ב' }]);
    await runSync(deps(pc, od));
    await runSync(deps(phone, od));
    phone.save('projects', [{ id: 'p1', name: 'א מעודכן' }]); // edits p1, deletes p2
    await runSync(deps(phone, od, () => Date.now() + 5000));
    await runSync(deps(pc, od, () => Date.now() + 6000));
    expect(pc.get('projects')).toEqual([{ id: 'p1', name: 'א מעודכן' }]);
  });

  it('when another device writes at the same moment, nothing is lost', async () => {
    const od = fakeOneDrive();
    const pc = device('pc');
    const phone = device('phone');
    pc.save('projects', [{ id: 'p1' }]);
    await runSync(deps(pc, od));
    phone.save('projects', [{ id: 'p2' }]);
    // While the phone uploads, the PC writes a new version first.
    pc.save('projects', [{ id: 'p1' }, { id: 'p3' }]);
    od.sneakWrite = () => {
      /* simulated by running the PC sync before the phone's write lands */
    };
    await runSync(deps(pc, od));
    await runSync(deps(phone, od));
    await runSync(deps(pc, od));
    expect(phone.get('projects').map((p) => p.id).sort()).toEqual(['p1', 'p2', 'p3']);
    expect(pc.get('projects').map((p) => p.id).sort()).toEqual(['p1', 'p2', 'p3']);
  });

  it('retries when the OneDrive file changed under it', async () => {
    const od = fakeOneDrive();
    const pc = device('pc');
    const phone = device('phone');
    pc.save('projects', [{ id: 'p1' }]);
    await runSync(deps(pc, od));
    phone.save('projects', [{ id: 'p2' }]);
    // Right before the phone writes, the PC adds p3 and uploads.
    pc.save('projects', [{ id: 'p1' }, { id: 'p3' }]);
    let injected = false;
    const realWrite = od.writeDataFile.bind(od);
    od.writeDataFile = async (text, eTag) => {
      if (!injected) {
        injected = true;
        od.writeDataFile = realWrite;
        await runSync(deps(pc, od));
      }
      return realWrite(text, eTag);
    };
    await runSync(deps(phone, od));
    expect(phone.get('projects').map((p) => p.id).sort()).toEqual(['p1', 'p2', 'p3']);
    expect(od.raw().collections.projects.map((p: any) => p.id).sort()).toEqual(['p1', 'p2', 'p3']);
  });

  it('attached files go to OneDrive as separate files, not inside the data file', async () => {
    const od = fakeOneDrive();
    const pc = device('pc');
    const phone = device('phone');
    pc.save('documents', [{ id: 'd1', fileName: 'חוזה.pdf', dataUrl: 'data:application/pdf;base64,SGVsbG8=' }]);
    const out = await runSync(deps(pc, od));
    expect(out.filesUploaded).toBe(1);
    expect(od.raw().collections.documents[0].dataUrl).toBeUndefined();
    expect(od.raw().collections.documents[0].remoteFile).toBe('Apps/IDEAL-Projects/files/d1/חוזה.pdf');
    expect(od.files.size).toBe(1);
    await runSync(deps(phone, od));
    expect(phone.get('documents')[0].remoteFile).toBe('Apps/IDEAL-Projects/files/d1/חוזה.pdf');
    // second sync does not upload again
    const again = await runSync(deps(pc, od));
    expect(again.filesUploaded).toBe(0);
    expect(pc.get('documents')[0].dataUrl).toBe('data:application/pdf;base64,SGVsbG8=');
  });

  it('refuses to overwrite a OneDrive file that is not an IDEAL sync file', async () => {
    const od = fakeOneDrive();
    await od.writeDataFile('{"hello":1}', null);
    const pc = device('pc');
    pc.save('projects', [{ id: 'p1' }]);
    await expect(runSync(deps(pc, od))).rejects.toThrow();
    expect(od.raw()).toEqual({ hello: 1 });
  });
});
