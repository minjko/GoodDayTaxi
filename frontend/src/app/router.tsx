import { createBrowserRouter, createHashRouter, type RouteObject } from 'react-router';
import { NotFoundPage } from '@/pages/not-found/NotFoundPage';
import type { AppConfig } from '@/shared/config';
import { AccessGuard } from './AccessGuard';
import { CrashPage } from './CrashPage';
import { routes } from './routes';

export const routeObjects: RouteObject[] = [
  {
    errorElement: <CrashPage />,
    children: [
      { path: '/', element: <AccessGuard /> },
      ...routes.map(({ path, access, element }) => ({
        path,
        element: <AccessGuard access={access}>{element}</AccessGuard>,
      })),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export function createAppRouter({ routerMode, basePath }: AppConfig) {
  return routerMode === 'history'
    ? createBrowserRouter(routeObjects, { basename: basePath })
    : createHashRouter(routeObjects);
}
