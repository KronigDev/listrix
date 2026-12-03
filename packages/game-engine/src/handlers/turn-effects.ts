import type { Ctx, GameState } from '../types.ts';
import type { Out } from '../util.ts';

/** Wird aufgerufen, wenn ein Spieler entfernt wird oder aussetzt. Vollständig in Task 6. */
export function afterPlayerLeft(_s: GameState, _playerId: string, _ctx: Ctx, _out: Out): void {
  // Zugwechsel folgt mit der Antwortphase.
}

/** Antwortzeit abgelaufen. Vollständig in Task 6. */
export function handleAnswerTimeout(_s: GameState, _ctx: Ctx, _out: Out): void {
  // folgt mit der Antwortphase
}
