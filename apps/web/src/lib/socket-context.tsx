import { createContext, useContext, type ReactNode } from 'react';
import type { SocketFactory } from './socket.ts';

/** Optionaler Socket-Ersatz für Seiten (Tests). Ohne Provider baut `useGameSocket` echtes Socket.IO auf. */
const SocketFactoryContext = createContext<SocketFactory | undefined>(undefined);

export function SocketFactoryProvider({ value, children }: { value: SocketFactory; children: ReactNode }) {
  return <SocketFactoryContext value={value}>{children}</SocketFactoryContext>;
}

export function useSocketFactory(): SocketFactory | undefined {
  return useContext(SocketFactoryContext);
}
