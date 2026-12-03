import { createContext, use, type ReactNode } from 'react';
import type { SocketFactory } from './socket.ts';

const Ctx = createContext<SocketFactory | undefined>(undefined);

/** Tests injizieren hier einen Fake-Socket; ohne Provider verbindet useGameSocket echt. */
export function SocketFactoryProvider({
  factory,
  children,
}: {
  factory: SocketFactory;
  children: ReactNode;
}) {
  return <Ctx value={factory}>{children}</Ctx>;
}

export function useSocketFactory(): SocketFactory | undefined {
  return use(Ctx);
}
