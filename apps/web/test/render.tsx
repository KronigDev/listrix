import { QueryClient } from '@tanstack/react-query';
import { render, type RenderResult } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { Providers } from '../src/app/providers.tsx';
import { routes } from '../src/app/router.tsx';

/** Rendert die ganze App an einer Route; jeder Test bekommt einen frischen Query-Cache. */
export function renderApp(
  path: string,
): RenderResult & { router: ReturnType<typeof createMemoryRouter>; client: QueryClient } {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  const utils = render(
    <Providers client={client}>
      <RouterProvider router={router} />
    </Providers>,
  );
  return { ...utils, router, client };
}
