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

/** Gets an access token without user interaction; returns null if a new sign-in is needed. */
export async function getAccessToken(): Promise<string | null> {
  const pca = await getPca();
  const account = pca.getActiveAccount();
  if (!account) return null;
  try {
    const res = await pca.acquireTokenSilent({ scopes: GRAPH_SCOPES, account });
    return res.accessToken;
  } catch (err) {
    if (err instanceof InteractionRequiredAuthError) return null;
    throw err;
  }
}
