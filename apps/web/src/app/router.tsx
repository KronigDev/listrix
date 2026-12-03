import { createBrowserRouter, type RouteObject } from 'react-router';
import { Admin } from '../features/admin/Admin.tsx';
import { History } from '../features/history/History.tsx';
import { Settings } from '../features/settings/Settings.tsx';
import { ErrorPage } from '../features/system/ErrorPage.tsx';
import { NotFound } from '../features/system/NotFound.tsx';
import { Pending } from '../features/system/Pending.tsx';
import { Join } from '../features/public/Join.tsx';
import { Landing } from '../features/public/Landing.tsx';
import { Login } from '../features/public/Login.tsx';
import { Setup } from '../features/public/Setup.tsx';
import { RequireAuth } from './RequireAuth.tsx';
import { PublicShell, Shell } from './Shell.tsx';

export const routes: RouteObject[] = [
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <PublicShell />,
        children: [
          { path: '/', element: <Landing /> },
          { path: '/setup', element: <Setup /> },
          { path: '/login', element: <Login /> },
          { path: '/join', element: <Join /> },
          { path: '/join/:code', element: <Join /> },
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
          { path: 'history', element: <History /> },
          { path: 'settings', element: <Settings /> },
          {
            path: 'admin',
            element: (
              <RequireAuth role="admin">
                <Admin />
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
