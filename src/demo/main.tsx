import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo';
import '@fontsource-variable/playfair-display';
import { trackWhatsAppClicks } from '../analytics';
import { DemoPage } from './DemoPage';
import './demo.css';

trackWhatsAppClicks();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DemoPage />
  </StrictMode>,
);
