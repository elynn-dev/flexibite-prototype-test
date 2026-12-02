import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PlannerProvider } from '../state/PlannerProvider';
import { WebApp } from './WebApp';
import '../styles/global.css';
import './web.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PlannerProvider>
      <WebApp />
    </PlannerProvider>
  </StrictMode>,
);
