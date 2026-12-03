import * as React from 'react'
import * as ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { registerServiceWorker } from './pwa/registerSW'
import GlobalErrorBoundary from './components/GlobalErrorBoundary'

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <GlobalErrorBoundary>
      <App />
    </GlobalErrorBoundary>
  </React.StrictMode>
);

// Tell the boot guard in index.html that the app started, and re-arm its one-time recovery.
(window as any).__dpBooted = true;
try { sessionStorage.removeItem('dp_boot_recover'); } catch { /* storage unavailable */ }

// Register the vite-plugin-pwa generated service worker via a guarded wrapper.
// Wrapper refuses to register on dev / iframe / Lovable preview hosts and
// honors ?sw=off as a manual kill-switch.
registerServiceWorker();
