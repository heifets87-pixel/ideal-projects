/**
 * Keeps OneDrive sync running in the background while the app is open:
 * at start-up, a few seconds after each change, when the device is back online,
 * when the app comes back to the screen, and every 2 minutes.
 */
import {
  StorageService,
  SYNC_COLLECTION_KEYS,
  SYNC_LIST_KEYS,
  LOCAL_CHANGE_EVENT,
} from '../services/storageService';
import { ConflictEntry, AnyRecord } from './syncModel';
import { runSync, InvalidRemoteFileError } from './syncService';
import { createOneDriveClient, GraphError, OneDriveApi, OneDriveFile } from './oneDriveClient';
import { sharedProjects, projectsListKey, projectsListFile } from './projectsList';
import { PROJECTS_LIST_FILE, INSPECTION_REPORTS_ROOT } from './oneDriveNames';
import { isSyncConfigured, saveSyncSettings, SyncSettings } from './syncSettings';

/** The Microsoft sign-in library is large, so it is loaded only when sync is set up. */
const loadAuth = () => import('./msAuth');

const DOCUMENTS_KEY = 'ideal_documents_v2';
const STATE_KEY = 'ideal_sync_state_v1';
const CONFLICTS_KEY = 'ideal_sync_conflicts_v1';
const PROJECTS_LIST_KEY = 'ideal_sync_projects_list_v1';
const MAX_CONFLICTS = 50;
const AUTO_INTERVAL_MS = 2 * 60 * 1000;
const CHANGE_DELAY_MS = 3000;

export type SyncPhase = 'not_configured' | 'signed_out' | 'idle' | 'syncing' | 'offline' | 'error';

export interface SyncStatus {
  phase: SyncPhase;
  accountName?: string;
  accountEmail?: string;
  lastSyncAt?: string;
  pendingChanges: boolean;
  errorMessage?: string;
  conflicts: ConflictEntry[];
}

type Listener = (s: SyncStatus) => void;

const listeners = new Set<Listener>();
let status: SyncStatus = { phase: 'not_configured', pendingChanges: false, conflicts: [] };
let started = false;
let running = false;
let again = false;
let changeTimer: ReturnType<typeof setTimeout> | null = null;

function loadState(): { lastSyncAt?: string; pending?: boolean } {
  try {
    return JSON.parse(localStorage.getItem(STATE_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function saveState(patch: { lastSyncAt?: string; pending?: boolean }) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify({ ...loadState(), ...patch }));
  } catch {
    /* ignore */
  }
}

function loadConflicts(): ConflictEntry[] {
  try {
    const v = JSON.parse(localStorage.getItem(CONFLICTS_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function saveConflicts(list: ConflictEntry[]) {
  try {
    localStorage.setItem(CONFLICTS_KEY, JSON.stringify(list.slice(0, MAX_CONFLICTS)));
  } catch {
    /* ignore */
  }
}

function setStatus(patch: Partial<SyncStatus>) {
  status = { ...status, ...patch };
  listeners.forEach((l) => l(status));
}

export function subscribeSync(listener: Listener): () => void {
  listeners.add(listener);
  listener(status);
  return () => listeners.delete(listener);
}

export function getSyncStatus(): SyncStatus {
  return status;
}

function deviceLabel(): string {
  const ua = navigator.userAgent;
  if (/iPhone|Android.+Mobile/i.test(ua)) return 'טלפון';
  if (/iPad|Android/i.test(ua)) return 'טאבלט';
  return 'מחשב';
}

function describeError(err: unknown): string {
  if (err instanceof InvalidRemoteFileError) {
    return 'קובץ הנתונים ב-OneDrive (Apps/IDEAL-Projects/ideal-data.json) אינו קובץ סנכרון תקין. הסנכרון נעצר כדי לא לדרוס אותו.';
  }
  if (err instanceof GraphError) {
    if (err.status === 401 || err.message === 'sign_in_required') return 'צריך להתחבר שוב לחשבון Microsoft.';
    if (err.status === 403) return 'אין הרשאה לקבצים ב-OneDrive. בדוק שההרשאה Files.ReadWrite אושרה ברישום האפליקציה.';
    if (err.status === 507) return 'אין מקום פנוי ב-OneDrive.';
    return `שגיאה מ-OneDrive (${err.status}).`;
  }
  if (err instanceof Error && err.message === 'sync_busy') return 'הקובץ ב-OneDrive השתנה כמה פעמים ברצף. ננסה שוב בעוד רגע.';
  if (err instanceof TypeError) return 'אין חיבור לאינטרנט. השינויים נשמרו במכשיר ויסונכרנו כשהחיבור יחזור.';
  return 'הסנכרון נכשל. ננסה שוב בעוד רגע.';
}

async function refreshAccount() {
  if (!isSyncConfigured()) {
    setStatus({ phase: 'not_configured', accountName: undefined, accountEmail: undefined });
    return null;
  }
  const auth = await loadAuth();
  const account = await auth.getAccount();
  if (!account) {
    setStatus({ phase: 'signed_out', accountName: undefined, accountEmail: undefined });
    return null;
  }
  setStatus({ accountName: account.name || account.username, accountEmail: account.username });
  return account;
}

/** Runs one sync now (or right after the one in progress). */
export async function syncNow(): Promise<void> {
  if (running) {
    again = true;
    return;
  }
  if (!(await refreshAccount())) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    setStatus({ phase: 'offline' });
    return;
  }
  running = true;
  setStatus({ phase: 'syncing', errorMessage: undefined });
  try {
    const auth = await loadAuth();
    const api = createOneDriveClient(auth.getAccessToken);
    const outcome = await runSync({
      store: {
        getSnapshot: () => StorageService.getSyncSnapshot(),
        apply: (snap, changed) => StorageService.applySyncedSnapshot(snap, changed),
      },
      api,
      collectionKeys: SYNC_COLLECTION_KEYS,
      listKeys: SYNC_LIST_KEYS,
      documentsKey: DOCUMENTS_KEY,
      deviceLabel: deviceLabel(),
    });
    await publishProjectsList(api);
    let conflicts = status.conflicts;
    if (outcome.conflicts.length) {
      conflicts = [...outcome.conflicts, ...conflicts].slice(0, MAX_CONFLICTS);
      saveConflicts(conflicts);
    }
    const lastSyncAt = new Date().toISOString();
    saveState({ lastSyncAt, pending: false });
    setStatus({
      phase: 'idle',
      lastSyncAt,
      pendingChanges: false,
      conflicts,
      errorMessage: outcome.fileErrors ? `${outcome.fileErrors} קבצים מצורפים לא הועלו ל-OneDrive. ננסה שוב בסנכרון הבא.` : undefined,
    });
  } catch (err) {
    console.warn('OneDrive sync failed', err);
    const offline = err instanceof TypeError || navigator.onLine === false;
    if (err instanceof GraphError && (err.status === 401 || err.message === 'sign_in_required')) {
      setStatus({ phase: 'signed_out', errorMessage: describeError(err) });
    } else {
      setStatus({ phase: offline ? 'offline' : 'error', errorMessage: describeError(err) });
    }
  } finally {
    running = false;
    if (again) {
      again = false;
      void syncNow();
    }
  }
}

function onLocalChange() {
  saveState({ pending: true });
  setStatus({ pendingChanges: true });
  if (changeTimer) clearTimeout(changeTimer);
  changeTimer = setTimeout(() => void syncNow(), CHANGE_DELAY_MS);
}

/** Starts background sync. Safe to call more than once. */
export async function startSync(): Promise<void> {
  const saved = loadState();
  setStatus({ lastSyncAt: saved.lastSyncAt, pendingChanges: Boolean(saved.pending), conflicts: loadConflicts() });
  if (!started) {
    started = true;
    window.addEventListener(LOCAL_CHANGE_EVENT, onLocalChange);
    window.addEventListener('online', () => void syncNow());
    window.addEventListener('offline', () => {
      if (status.phase !== 'not_configured' && status.phase !== 'signed_out') setStatus({ phase: 'offline' });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void syncNow();
    });
    setInterval(() => {
      if (document.visibilityState === 'visible') void syncNow();
    }, AUTO_INTERVAL_MS);
  }
  if (!isSyncConfigured()) {
    setStatus({ phase: 'not_configured' });
    return;
  }
  try {
    await (await loadAuth()).initAuth();
  } catch (err) {
    console.warn('Microsoft sign-in setup failed', err);
    setStatus({ phase: 'error', errorMessage: 'לא ניתן להפעיל את ההתחברות ל-Microsoft. בדוק את מזהה האפליקציה בהגדרות הסנכרון.' });
    return;
  }
  await syncNow();
}

export async function signInToOneDrive() {
  await (await loadAuth()).signIn();
}

export async function signOutOfOneDrive() {
  await (await loadAuth()).signOut();
}

export async function updateSyncSettings(settings: SyncSettings) {
  saveSyncSettings(settings);
  (await loadAuth()).resetAuth();
  await startSync();
}

/** Puts back a version that was replaced in a sync conflict. */
export function restoreConflict(index: number) {
  const entry = status.conflicts[index];
  if (!entry?.lostRecord) return;
  StorageService.restoreSyncedRecord(entry.collection, entry.lostRecord as AnyRecord);
  dismissConflict(index);
}

export function dismissConflict(index: number) {
  const conflicts = status.conflicts.filter((_, i) => i !== index);
  saveConflicts(conflicts);
  setStatus({ conflicts });
}

/**
 * Writes the project list for IDEAL פיקוח when it changed. Best effort: a failure here
 * does not fail the sync, and it is tried again on the next sync.
 */
async function publishProjectsList(api: OneDriveApi) {
  try {
    const list = sharedProjects(StorageService.getProjects() as unknown as Record<string, unknown>[]);
    const key = projectsListKey(list);
    if (localStorage.getItem(PROJECTS_LIST_KEY) === key) return;
    await api.writeOwnFile(PROJECTS_LIST_FILE, projectsListFile(list), 'application/json');
    localStorage.setItem(PROJECTS_LIST_KEY, key);
  } catch (err) {
    console.warn('Could not write the project list for IDEAL פיקוח', err);
  }
}

export interface InspectionFolder {
  folderName: string;
  files: OneDriveFile[];
}

/** All report PDFs that IDEAL פיקוח saved to OneDrive, one group per project folder (read only). */
export async function listInspectionReports(): Promise<InspectionFolder[]> {
  const auth = await loadAuth();
  const api = createOneDriveClient(auth.getAccessToken);
  const folders = await api.listSubfolders(INSPECTION_REPORTS_ROOT);
  const groups: InspectionFolder[] = [];
  for (const folderName of folders) {
    const files = (await api.listFolder(`${INSPECTION_REPORTS_ROOT}/${folderName}`))
      .filter((f) => /\.pdf$/i.test(f.name))
      .sort((a, b) => (a.modifiedAt < b.modifiedAt ? 1 : -1));
    groups.push({ folderName, files });
  }
  return groups;
}

/** Downloads an attached file that was uploaded from another device. */
export async function downloadSyncedFile(path: string): Promise<Blob> {
  const auth = await loadAuth();
  return createOneDriveClient(auth.getAccessToken).downloadAttachment(path);
}
