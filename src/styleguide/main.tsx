import '@/shared/configs/i18n';
import '@/app/styles/index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { DesignSystemProvider } from '@/shared/design-system';

import { StyleGuide } from './StyleGuide';

const root = document.getElementById('root');
if (!root) {
  throw new Error('#root element is missing from ui.html');
}

createRoot(root).render(
  <StrictMode>
    <DesignSystemProvider>
      <StyleGuide />
    </DesignSystemProvider>
  </StrictMode>,
);
