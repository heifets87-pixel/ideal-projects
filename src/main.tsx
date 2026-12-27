import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';
import { isSilentSignInFrame } from './sync/silentFrame';

function startApp() {
  // Register PWA service worker with automatic cache updates and safe reload on update
  let isRefreshingForUpdate = false;
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!isRefreshingForUpdate) {
        isRefreshingForUpdate = true;
        window.location.reload();
      }
    });
  }

  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      updateSW(true).catch(() => {});
    },
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        registration.update().catch(() => {});
      }
    },
  });

  createRoot(document.getElementById('root')!).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

// When the Microsoft sign-in is renewed in the background, Microsoft sends the
// answer back to this app's address inside a hidden frame at the bottom of the
// page. The app must not start there: it would scroll the real page to the
// bottom, start a second sync, and could swallow the answer before the sign-in
// library reads it.
if (!isSilentSignInFrame(window)) {
  startApp();
}
