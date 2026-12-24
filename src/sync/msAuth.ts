/**
 * Sign-in with a Microsoft (work/school) account, used only to read and write
 * the app's own files in the user's OneDrive.
 */
import {
  PublicClientApplication,
  InteractionRequiredAuthError,
  type AccountInfo,
  type IPublicClientApplication,
} from '@azure/msal-browser';

import { getSyncSettings, isSyncConfigured, getRedirectUri } from './syncSettings';

export const GRAPH_SCOPES = ['Files.ReadWrite', 'User.Read'];

let pcaPromise: Promise<IPublicClientApplication> | null = null;

/** Forget the sign-in setup (after the IDs were changed). */
export function resetAuth() {
  pcaPromise = null;
}

async function getPca(): Promise<IPublicClientApplication> {
  if (!isSyncConfigured()) throw new Error('not_configured');
  if (!pcaPromise) {
    const { clientId, tenantId } = getSyncSettings();
    pcaPromise = (async () => {
      const pca = new PublicClientApplication({
        auth: {
          clientId,
          authority: `https://login.microsoftonline.com/${tenantId}`,
          redirectUri: getRedirectUri(),
          postLogoutRedirectUri: getRedirectUri(),
        },
        cache: { cacheLocation: 'localStorage' },
      });
      await pca.initialize();
      const result = await pca.handleRedirectPromise().catch((err) => {
        console.warn('Microsoft sign-in did not complete', err);
        return null;
      });
      if (result?.account) pca.setActiveAccount(result.account);
      if (!pca.getActiveAccount()) {
        const [first] = pca.getAllAccounts();
        if (first) pca.setActiveAccount(first);
      }
      return pca;
    })();
    pcaPromise.catch(() => {
      pcaPromise = null;
    });
  }
  return pcaPromise;
}

/** Call once when the app starts, so a returning sign-in redirect is completed. */
export async function initAuth(): Promise<AccountInfo | null> {
  if (!isSyncConfigured()) return null;
  const pca = await getPca();
  return pca.getActiveAccount();
}

export async function getAccount(): Promise<AccountInfo | null> {
  if (!isSyncConfigured()) return null;
  return (await getPca()).getActiveAccount();
}

export async function signIn(): Promise<void> {
  const pca = await getPca();
  await pca.loginRedirect({ scopes: GRAPH_SCOPES, prompt: 'select_account' });
}

export async function signOut(): Promise<void> {
  const pca = await getPca();
  const account = pca.getActiveAccount();
  await pca.logoutRedirect({ account: account || undefined });
}

/** MSAL error codes that mean "no connection", not "the sign-in has expired". */
const NETWORK_ERROR_CODES = new Set(['no_network_connectivity', 'post_request_failed', 'get_request_failed']);

/**
 * True when a failed silent token request means the user has to sign in again.
 *
 * After about a day the saved sign-in expires. MSAL then tries to renew it in a
 * hidden frame, and when the browser blocks that (common in Chrome), it throws a
 * browser error instead of InteractionRequiredAuthError. That case also needs a
 * new sign-in, so it must not end up as the generic "sync failed" message.
 */
export function needsNewSignIn(err: unknown): boolean {
  if (err instanceof InteractionRequiredAuthError) return true;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  const code =
    err && typeof err === 'object' && 'errorCode' in err ? String((err as { errorCode: unknown }).errorCode) : '';
  if (!code) return false;
  return !NETWORK_ERROR_CODES.has(code);
}

/** Gets an access token without user interaction; returns null if a new sign-in is needed. */
export async function getAccessToken(): Promise<string | null> {
  const pca = await getPca();
  const account = pca.getActiveAccount();
  if (!account) return null;
  try {
    const res = await pca.acquireTokenSilent({ scopes: GRAPH_SCOPES, account });
    return res.accessToken;
  } catch (err) {
    if (needsNewSignIn(err)) {
      console.warn('Microsoft sign-in expired; a new sign-in is needed', err);
      return null;
    }
    throw err;
  }
}
