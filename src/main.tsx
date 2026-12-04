import * as React from 'react'
import * as ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { registerServiceWorker } from './pwa/registerSW'
import GlobalErrorBoundary from './components/GlobalErrorBoundary'

function ReadyApp() {
  React.useEffect(() => {
    (window as Window & { __dpMarkReady?: () => void }).__dpMarkReady?.();
  }, []);
  return <App />;
}

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <GlobalErrorBoundary>
        <ReadyApp />
      </GlobalErrorBoundary>
    </React.StrictMode>
  );
}

// Register the vite-plugin-pwa generated service worker via a guarded wrapper.
// Wrapper refuses to register on dev / iframe / Lovable preview hosts and
// honors ?sw=off as a manual kill-switch.
registerServiceWorker();
