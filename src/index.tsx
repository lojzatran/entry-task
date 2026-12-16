import {QueryClientProvider} from '@tanstack/react-query';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {HelmetProvider} from 'react-helmet-async';
import {createQueryClient} from './api/queryClient';
import App from './App';
import GlobalStyles from './GlobalStyles';
import './i18n/i18n';

const queryClient = createQueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <App />
        <GlobalStyles />
      </HelmetProvider>
    </QueryClientProvider>
  </StrictMode>
);
