import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo';
import './styles/tokens.css';
import './styles/base.css';
import { App } from './App';
import { trackWhatsAppClicks } from './analytics';

trackWhatsAppClicks();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
