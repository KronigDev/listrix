import type { Ctx, GameState } from '../types.ts';
import type { Out } from '../util.ts';

export function finishGame(s: GameState, _ctx: Ctx, out: Out): void {
  s.phase = 'finished';
  s.timer = null;
  s.paused = null;
  s.undoStack = [];
  out.event('game.finished');
}
