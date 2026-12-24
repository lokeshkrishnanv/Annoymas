import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { chaos } from './core/engine';
import './index.css';

// Dev only: the engine singleton for the console and automated tests.
if (import.meta.env.DEV) (window as unknown as { __chaos: typeof chaos }).__chaos = chaos;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
