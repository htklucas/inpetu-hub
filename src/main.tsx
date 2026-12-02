import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { TemaProvider } from './theme/tema';
import { iniciarConsentimento } from './privacy/consentimento';

// Religa só o que o titular já havia aceitado; sem aceite, nenhuma ferramenta opcional roda.
iniciarConsentimento();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <TemaProvider>
      <App />
    </TemaProvider>
  </StrictMode>,
);
