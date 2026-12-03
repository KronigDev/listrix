import type { GameConfig, Question } from '@listrix/shared';
import type { GameState } from './types.ts';

export function createGame(input: {
  id: string;
  config: GameConfig;
  questions: Question[];
  now: number;
}): GameState {
  return {
    id: input.id,
    version: 0,
    config: structuredClone(input.config),
    questions: structuredClone(input.questions),
    players: [],
    phase: 'lobby',
    round: null,
    usedQuestions: [],
    roundsPlayed: 0,
    timer: null,
    paused: null,
    roundScores: [],
    undoStack: [],
    tiebreakPlayerIds: null,
    createdAt: input.now,
  };
}
