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

export interface OneDriveApi {
  /** Returns null if the data file does not exist yet. */
  readDataFile(): Promise<RemoteDataFile | null>;
  /** Writes only if the file is still at `eTag` (null = must not exist yet). */
  writeDataFile(text: string, eTag: string | null): Promise<string>;
  uploadAttachment(docId: string, fileName: string, data: Blob): Promise<string>;
  downloadAttachment(path: string): Promise<Blob>;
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
      const res = await call(url, { method: 'PUT', headers, body: text });
      if (res.status === 412 || res.status === 409) throw new PreconditionFailedError();
      if (!res.ok) throw new GraphError(res.status, await res.text());
      return (await res.json()).eTag as string;
    },

    async uploadAttachment(docId, fileName, data) {
      const path = `${ONEDRIVE_FOLDER}/files/${safeFileName(docId)}/${safeFileName(fileName)}`;
      const res = await call(`${GRAPH}/me/drive/root:/${encodePath(path)}:/content`, {
        method: 'PUT',
        headers: { 'Content-Type': data.type || 'application/octet-stream' },
        body: data,
      });
      if (!res.ok) throw new GraphError(res.status, await res.text());
      return path;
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
