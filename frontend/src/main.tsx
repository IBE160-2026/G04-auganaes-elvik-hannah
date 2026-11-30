import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Before App, so a page's own stylesheet comes after the shared one and may add to it.
import './styles/pages.css';
import { App } from './App';
import { registerServiceWorker } from './registerServiceWorker';
import './styles/global.css';

const root = document.getElementById('root');
if (!root) throw new Error('Fant ikke #root i index.html');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

registerServiceWorker();
