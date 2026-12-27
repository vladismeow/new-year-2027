import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/unbounded/500.css';
import '@fontsource/unbounded/700.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/600.css';
import '@/styles/global.scss';
import { App } from '@/app/App';
import { installDevReset } from '@/app/persistence';
import { storageKeys } from '@/config';

if (import.meta.env.DEV) installDevReset(storageKeys.opened);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
