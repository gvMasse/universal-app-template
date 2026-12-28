import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import App from './app';
import { api, queryClient, TRPCProvider } from './services/api';
import { loadSession } from './services/session';
import { applyTheme } from './services/theme';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('#root is missing from index.html');
applyTheme(document.documentElement);

async function start(container: HTMLElement) {
  const [theme] = await Promise.all([
    window.desktop.readTheme(),
    loadSession().catch(() => undefined)
  ]);
  createRoot(container).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <TRPCProvider trpcClient={api} queryClient={queryClient}>
          <App theme={theme} />
        </TRPCProvider>
      </QueryClientProvider>
    </StrictMode>
  );
}

void start(root);
