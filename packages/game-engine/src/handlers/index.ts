import { lobbyHandlers } from './lobby.ts';
import type { Handlers } from './registry.ts';
import { roundHandlers } from './round.ts';
import { timerHandlers } from './timer.ts';

export const HANDLERS: Handlers = {
  ...lobbyHandlers,
  ...roundHandlers,
  ...timerHandlers,
};
