import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { SessionProvider } from '@/features/auth';
import { config } from '@/shared/config';
import '@/shared/theme';
import { createServices } from './createServices';
import { createAppRouter } from './router';

const { session } = createServices(config.apiBaseUrl);
void session.restore();

const root = document.getElementById('root');
if (!root) throw new Error('index.html에 root 요소가 없다.');

createRoot(root).render(
  <StrictMode>
    <SessionProvider session={session}>
      <RouterProvider router={createAppRouter(config)} />
    </SessionProvider>
  </StrictMode>,
);
