import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PlannerProvider } from '../state/PlannerProvider';
import { WebApp } from './WebApp';
import { WEB_PLANS } from './webRecipes';
import '../styles/global.css';
import './web.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PlannerProvider plans={WEB_PLANS} storageKey="flexibite-web">
      <WebApp />
    </PlannerProvider>
  </StrictMode>,
);
