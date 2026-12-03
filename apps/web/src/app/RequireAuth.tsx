import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useMe, type Role } from '../lib/queries.ts';
import { NotFound } from '../features/system/NotFound.tsx';
import { Spinner } from '../ui/index.ts';

/** Schützt Moderationsbereiche; ohne Sitzung → Login mit Rücksprungziel. */
export function RequireAuth({ children, role }: { children: ReactNode; role?: Role }) {
  const me = useMe();
  const location = useLocation();
  if (me.isPending) {
    return (
      <div className="grid min-h-[50dvh] place-items-center text-muted">
        <Spinner className="size-5" />
      </div>
    );
  }
  if (!me.data) {
    const next = location.pathname + location.search;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }
  if (role && me.data.role !== role) return <NotFound />;
  return children;
}
