import { lobbyHandlers } from './lobby.ts';
import type { Handlers } from './registry.ts';

export const HANDLERS: Handlers = {
  ...lobbyHandlers,
};
