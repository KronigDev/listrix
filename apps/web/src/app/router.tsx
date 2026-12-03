import { createBrowserRouter, type RouteObject } from 'react-router';
import { ErrorPage } from '../features/system/ErrorPage.tsx';
import { NotFound } from '../features/system/NotFound.tsx';
import { Pending } from '../features/system/Pending.tsx';
import { RequireAuth } from './RequireAuth.tsx';
import { PublicShell, Shell } from './Shell.tsx';

export const routes: RouteObject[] = [
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <PublicShell />,
        children: [
          { path: '/', element: <Pending name="Start" /> },
          { path: '/setup', element: <Pending name="Setup" /> },
          { path: '/login', element: <Pending name="Login" /> },
          { path: '/join', element: <Pending name="Join" /> },
          { path: '/join/:code', element: <Pending name="Join" /> },
          { path: '*', element: <NotFound /> },
        ],
      },
      { path: '/play/:roomId', element: <Pending name="Play" /> },
      { path: '/watch/:token', element: <Pending name="Watch" /> },
      { path: '/display/:token', element: <Pending name="Display" /> },
      {
        path: '/app',
        element: (
          <RequireAuth>
            <Shell />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Pending name="Dashboard" /> },
          { path: 'rooms/:id', element: <Pending name="Room" /> },
          { path: 'sets', element: <Pending name="Sets" /> },
          { path: 'sets/:id', element: <Pending name="Set" /> },
          { path: 'sets/:id/edit', element: <Pending name="Edit set" /> },
          { path: 'history', element: <Pending name="History" /> },
          { path: 'settings', element: <Pending name="Settings" /> },
          {
            path: 'admin',
            element: (
              <RequireAuth role="admin">
                <Pending name="Admin" />
              </RequireAuth>
            ),
          },
        ],
      },
    ],
  },
];

export function createAppRouter() {
  return createBrowserRouter(routes);
}
