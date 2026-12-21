/**
 * Runs the OneDrive sync: download the shared data file, merge it with this
 * device, upload attached files, then write the result back to OneDrive (only if
 * nobody else wrote in the meantime) and to this device.
 */
import { mergeSnapshots, pruneTombstones, ConflictEntry, RemoteFile, SyncSnapshot, AnyRecord } from './syncModel';
import { OneDriveApi, PreconditionFailedError, dataUrlToBlob } from './oneDriveClient';

export interface LocalStore {
  getSnapshot(): SyncSnapshot;
  apply(snapshot: SyncSnapshot, dataChanged: boolean): void;
}

export interface SyncDeps {
  store: LocalStore;
  api: OneDriveApi;
  collectionKeys: string[];
  listKeys: string[];
  documentsKey: string;
  deviceLabel: string;
  now?: () => number;
}

export interface SyncOutcome {
  downloaded: boolean;
  uploaded: boolean;
  conflicts: ConflictEntry[];
  filesUploaded: number;
  fileErrors: number;
}

export class InvalidRemoteFileError extends Error {
  constructor() {
    super('The data file in OneDrive is not a valid IDEAL sync file');
  }
}

function parseRemote(text: string): SyncSnapshot {
  let data: Partial<RemoteFile>;
  try {
    data = JSON.parse(text);
  } catch {
    throw new InvalidRemoteFileError();
  }
  if (!data || data.format !== 'ideal_sync_v1' || typeof data.collections !== 'object' || typeof data.meta !== 'object') {
    throw new InvalidRemoteFileError();
  }
  return { collections: data.collections || {}, meta: data.meta || {}, lists: data.lists || {} };
}

const fingerprint = (s: SyncSnapshot) => JSON.stringify(s.collections) + JSON.stringify(s.lists);

export async function runSync(deps: SyncDeps): Promise<SyncOutcome> {
  const now = deps.now || Date.now;
  const outcome: SyncOutcome = { downloaded: false, uploaded: false, conflicts: [], filesUploaded: 0, fileErrors: 0 };

  for (let attempt = 0; attempt < 4; attempt++) {
    const remoteFile = await deps.api.readDataFile();
    const remote = remoteFile ? parseRemote(remoteFile.text) : null;
    const before = deps.store.getSnapshot();
    const t = now();
    const result = mergeSnapshots(before, remote, deps.collectionKeys, deps.listKeys, t);

    // Upload attached files that are not in OneDrive yet, and point the record at them.
    const localDocs = result.local.collections[deps.documentsKey] || [];
    const remoteDocs = result.remote.collections[deps.documentsKey] || [];
    for (let i = 0; i < localDocs.length; i++) {
      const doc = localDocs[i] as AnyRecord & { dataUrl?: string; remoteFile?: string; fileName?: string };
      if (typeof doc.dataUrl !== 'string' || !doc.dataUrl.startsWith('data:') || doc.remoteFile) continue;
      try {
        const path = await deps.api.uploadAttachment(doc.id, doc.fileName || `${doc.id}.bin`, dataUrlToBlob(doc.dataUrl));
        localDocs[i] = { ...doc, remoteFile: path };
        const r = remoteDocs.findIndex((d) => d.id === doc.id);
        if (r >= 0) remoteDocs[r] = { ...remoteDocs[r], remoteFile: path };
        const u = Math.max(t, (result.local.meta[deps.documentsKey]?.[doc.id]?.u ?? 0) + 1);
        result.local.meta[deps.documentsKey][doc.id] = { u, s: u };
        result.remote.meta[deps.documentsKey][doc.id] = { u };
        result.localChanged = true;
        result.remoteChanged = true;
        outcome.filesUploaded++;
      } catch {
        outcome.fileErrors++;
      }
    }

    if (result.remoteChanged) {
      const file: RemoteFile = {
        format: 'ideal_sync_v1',
        savedAt: new Date(t).toISOString(),
        savedBy: deps.deviceLabel,
        collections: result.remote.collections,
        meta: pruneTombstones(result.remote.meta, t),
        lists: result.remote.lists,
      };
      try {
        await deps.api.writeDataFile(JSON.stringify(file), remoteFile ? remoteFile.eTag : null);
      } catch (err) {
        if (err instanceof PreconditionFailedError) continue; // another device wrote first: merge again
        throw err;
      }
      outcome.uploaded = true;
    }

    // If the user changed something on this device while we were syncing, start
    // over so that change is not overwritten.
    if (fingerprint(deps.store.getSnapshot()) !== fingerprint(before)) continue;

    deps.store.apply(result.local, result.localChanged);
    outcome.downloaded = result.localChanged;
    outcome.conflicts = result.conflicts;
    return outcome;
  }
  throw new Error('sync_busy');
}
