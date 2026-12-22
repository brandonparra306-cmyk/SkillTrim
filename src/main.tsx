import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

function isTransientHmrError(value: unknown): boolean {
  const message =
    value instanceof Error
      ? `${value.name} ${value.message}`
      : typeof value === 'string'
        ? value
        : '';
  return (
    /\[vite\]/i.test(message) &&
    /(websocket|failed to connect|connection lost|hmr)/i.test(message)
  ) || /failed to open web socket|websocket closed without opened/i.test(message);
}

window.addEventListener('unhandledrejection', (event) => {
  if (isTransientHmrError(event.reason)) {
    event.preventDefault();
  }
});

window.addEventListener('error', (event) => {
  if (isTransientHmrError(event.error ?? event.message)) {
    event.preventDefault();
  }
});

createRoot(document.getElementById('root')!).render(<App />);
