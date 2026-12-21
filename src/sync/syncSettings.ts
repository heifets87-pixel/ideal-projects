/**
 * Settings for the Microsoft sign-in used by OneDrive sync (no heavy imports here,
 * so the sign-in library loads only when sync is actually used).
 *
 * The app needs an "Application (client) ID" from a Microsoft Entra app
 * registration. It is read from the build setting VITE_MS_CLIENT_ID, or can be
 * typed once in the app (סנכרון והעברה > OneDrive) and is then kept on the device.
 */
const SETTINGS_KEY = 'ideal_sync_settings_v1';

export interface SyncSettings {
  clientId: string;
  /** Directory (tenant) ID, or 'organizations' for any work/school account. */
  tenantId: string;
}

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

export function getSyncSettings(): SyncSettings {
  let saved: Partial<SyncSettings> = {};
  try {
    saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {};
  } catch {
    saved = {};
  }
  return {
    clientId: (env.VITE_MS_CLIENT_ID || saved.clientId || '').trim(),
    tenantId: (env.VITE_MS_TENANT_ID || saved.tenantId || 'organizations').trim() || 'organizations',
  };
}

/** True when the IDs come from the build settings and cannot be edited in the app. */
export function settingsFromBuild(): boolean {
  return Boolean(env.VITE_MS_CLIENT_ID);
}

export function saveSyncSettings(settings: SyncSettings) {
  localStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify({ clientId: settings.clientId.trim(), tenantId: settings.tenantId.trim() || 'organizations' })
  );
}

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidClientId(id: string) {
  return GUID.test(id.trim());
}

export function isSyncConfigured(): boolean {
  return isValidClientId(getSyncSettings().clientId);
}

/** The exact address to register as the redirect URI in Microsoft Entra. */
export function getRedirectUri(): string {
  // BASE_URL is '/' normally and '/ideal-projects/' on GitHub Pages
  const base = ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/').replace(/\/?$/, '/');
  return `${window.location.origin}${base.startsWith('/') ? base : '/' + base}`;
}

