/**
 * Minimal Microsoft Graph client for the app's folder in the user's OneDrive:
 *   OneDrive > Apps > IDEAL-Projects > ideal-data.json   (all synced data)
 *   OneDrive > Apps > IDEAL-Projects > files > <id> > <file>   (attached documents)
 */
export const ONEDRIVE_FOLDER = 'Apps/IDEAL-Projects';
const DATA_FILE = `${ONEDRIVE_FOLDER}/ideal-data.json`;
const GRAPH = 'https://graph.microsoft.com/v1.0';

export class PreconditionFailedError extends Error {
  constructor() {
    super('The file in OneDrive changed while syncing');
  }
}

export class GraphError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export interface RemoteDataFile {
  text: string;
  eTag: string;
}

export interface OneDriveFile {
  name: string;
  path: string;
  size: number;
  modifiedAt: string;
}

export interface OneDriveApi {
  /** Returns null if the data file does not exist yet. */
  readDataFile(): Promise<RemoteDataFile | null>;
  /** Writes only if the file is still at `eTag` (null = must not exist yet). */
  writeDataFile(text: string, eTag: string | null): Promise<string>;
  uploadAttachment(docId: string, fileName: string, data: Blob): Promise<string>;
  downloadAttachment(path: string): Promise<Blob>;
  /** Overwrites a whole file that only this app writes (e.g. the project list). */
  writeOwnFile(path: string, text: string, contentType: string): Promise<void>;
  /** Files in a folder; an empty list if the folder does not exist. */
  listFolder(path: string): Promise<OneDriveFile[]>;
  /** Names of the sub-folders of a folder; an empty list if the folder does not exist. */
  listSubfolders(path: string): Promise<string[]>;
}

const encodePath = (path: string) => path.split('/').map(encodeURIComponent).join('/');

function safeFileName(name: string) {
  const cleaned = name.replace(/[\\/:*?"<>|#%]/g, '_').trim();
  return cleaned || 'file';
}

export function createOneDriveClient(getToken: () => Promise<string | null>): OneDriveApi {
  async function call(url: string, init: RequestInit = {}): Promise<Response> {
    const token = await getToken();
    if (!token) throw new GraphError(401, 'sign_in_required');
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${token}`);
    return fetch(url, { ...init, headers });
  }

  // Create missing folders on the way (Graph does not promise to create parents on upload).
  const knownFolders = new Set<string>();
  async function ensureFolder(folder: string): Promise<void> {
    const parts = folder.split('/').filter(Boolean);
    for (let i = 0; i < parts.length; i++) {
      const path = parts.slice(0, i + 1).join('/');
      if (knownFolders.has(path)) continue;
      const res = await call(`${GRAPH}/me/drive/root:/${encodePath(path)}`);
      if (res.status === 404) {
        const parent = parts.slice(0, i).join('/');
        const url = parent ? `${GRAPH}/me/drive/root:/${encodePath(parent)}:/children` : `${GRAPH}/me/drive/root/children`;
        const created = await call(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: parts[i], folder: {}, '@microsoft.graph.conflictBehavior': 'fail' }),
        });
        if (!created.ok && created.status !== 409) throw new GraphError(created.status, await created.text());
      } else if (!res.ok) {
        throw new GraphError(res.status, await res.text());
      }
      knownFolders.add(path);
    }
  }

  async function itemMeta(path: string): Promise<{ eTag: string; downloadUrl: string } | null> {
    const res = await call(`${GRAPH}/me/drive/root:/${encodePath(path)}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new GraphError(res.status, await res.text());
    const json = await res.json();
    return { eTag: json.eTag, downloadUrl: json['@microsoft.graph.downloadUrl'] };
  }

  return {
    async readDataFile() {
      const meta = await itemMeta(DATA_FILE);
      if (!meta) return null;
      const res = await fetch(meta.downloadUrl);
      if (!res.ok) throw new GraphError(res.status, 'download_failed');
      return { text: await res.text(), eTag: meta.eTag };
    },

    async writeDataFile(text, eTag) {
      const url =
        `${GRAPH}/me/drive/root:/${encodePath(DATA_FILE)}:/content` +
        (eTag ? '' : '?@microsoft.graph.conflictBehavior=fail');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (eTag) headers['If-Match'] = eTag;
      else await ensureFolder(ONEDRIVE_FOLDER);
      const res = await call(url, { method: 'PUT', headers, body: text });
      if (res.status === 412 || res.status === 409) throw new PreconditionFailedError();
      if (!res.ok) throw new GraphError(res.status, await res.text());
      return (await res.json()).eTag as string;
    },

    async uploadAttachment(docId, fileName, data) {
      const folder = `${ONEDRIVE_FOLDER}/files/${safeFileName(docId)}`;
      const path = `${folder}/${safeFileName(fileName)}`;
      await ensureFolder(folder);
      const res = await call(`${GRAPH}/me/drive/root:/${encodePath(path)}:/content`, {
        method: 'PUT',
        headers: { 'Content-Type': data.type || 'application/octet-stream' },
        body: data,
      });
      if (!res.ok) throw new GraphError(res.status, await res.text());
      return path;
    },

    async writeOwnFile(path, text, contentType) {
      await ensureFolder(path.split('/').slice(0, -1).join('/'));
      const res = await call(`${GRAPH}/me/drive/root:/${encodePath(path)}:/content`, {
        method: 'PUT',
        headers: { 'Content-Type': contentType },
        body: text,
      });
      if (!res.ok) throw new GraphError(res.status, await res.text());
    },

    async listFolder(path) {
      const out: OneDriveFile[] = [];
      let url: string | null =
        `${GRAPH}/me/drive/root:/${encodePath(path)}:/children?$select=name,size,lastModifiedDateTime,file&$top=200`;
      while (url) {
        const res = await call(url);
        if (res.status === 404) return [];
        if (!res.ok) throw new GraphError(res.status, await res.text());
        const json = await res.json();
        for (const it of json.value || []) {
          if (!it.file) continue; // skip sub-folders
          out.push({ name: it.name, path: `${path}/${it.name}`, size: it.size || 0, modifiedAt: it.lastModifiedDateTime || '' });
        }
        url = json['@odata.nextLink'] || null;
      }
      return out;
    },

    async listSubfolders(path) {
      const out: string[] = [];
      let url: string | null = `${GRAPH}/me/drive/root:/${encodePath(path)}:/children?$select=name,folder&$top=200`;
      while (url) {
        const res = await call(url);
        if (res.status === 404) return [];
        if (!res.ok) throw new GraphError(res.status, await res.text());
        const json = await res.json();
        for (const it of json.value || []) if (it.folder) out.push(it.name);
        url = json['@odata.nextLink'] || null;
      }
      return out;
    },

    async downloadAttachment(path) {
      const meta = await itemMeta(path);
      if (!meta) throw new GraphError(404, 'file_not_found');
      const res = await fetch(meta.downloadUrl);
      if (!res.ok) throw new GraphError(res.status, 'download_failed');
      return res.blob();
    },
  };
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [head, body] = dataUrl.split(',');
  const mime = /data:([^;]+)/.exec(head)?.[1] || 'application/octet-stream';
  const isBase64 = head.includes(';base64');
  const bytes = isBase64 ? Uint8Array.from(atob(body), (c) => c.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(body));
  return new Blob([bytes], { type: mime });
}
