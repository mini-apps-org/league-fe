import '@/shared/configs/i18n';
import '@/app/styles/index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app/App';
import { registerServiceWorker } from '@/app/register-sw';

const root = document.getElementById('root');
if (!root) {
  throw new Error('#root element is missing from index.html');
}

const renderApp = (container: HTMLElement): void => {
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
};

renderApp(root);

registerServiceWorker();
