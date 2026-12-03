import { createBrowserRouter, type RouteObject } from 'react-router';
import { Admin } from '../features/admin/Admin.tsx';
import { History } from '../features/history/History.tsx';
import { Settings } from '../features/settings/Settings.tsx';
import { ErrorPage } from '../features/system/ErrorPage.tsx';
import { NotFound } from '../features/system/NotFound.tsx';
import { Dashboard } from '../features/host/Dashboard.tsx';
import { RoomPage } from '../features/host/RoomPage.tsx';
import { Join } from '../features/public/Join.tsx';
import { Landing } from '../features/public/Landing.tsx';
import { Login } from '../features/public/Login.tsx';
import { Setup } from '../features/public/Setup.tsx';
import { Library } from '../features/sets/Library.tsx';
import { SetDetails } from '../features/sets/SetDetails.tsx';
import { SetEditor } from '../features/sets/SetEditor.tsx';
import { PlayerPage } from '../features/player/PlayerPage.tsx';
import { DisplayPage } from '../features/stage/DisplayPage.tsx';
import { WatchPage } from '../features/stage/WatchPage.tsx';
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
      { path: '/play/:roomId', element: <PlayerPage /> },
      { path: '/watch/:token', element: <WatchPage /> },
      { path: '/display/:token', element: <DisplayPage /> },
      {
        path: '/app',
        element: (
          <RequireAuth>
            <Shell />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'rooms/:id', element: <RoomPage /> },
          { path: 'sets', element: <Library /> },
          { path: 'sets/:id', element: <SetDetails /> },
          { path: 'sets/:id/edit', element: <SetEditor /> },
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
