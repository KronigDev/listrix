import {
  apply,
  createGame,
  projectHost,
  type Command,
  type GameState,
  type HostView,
} from '@listrix/game-engine';
import { DEFAULT_GAME_CONFIG, type GameConfig, type Question } from '@listrix/shared';

export const Q_FARBEN: Question = {
  id: 'q-farben',
  prompt: 'Nenne die Farben des Regenbogens.',
  category: 'Allgemeinwissen',
  description: null,
  hints: [],
  source: null,
  asOf: null,
  ordered: false,
  mediaRef: null,
  answers: ['Rot', 'Orange', 'Gelb', 'Grün', 'Blau', 'Violett'].map((t, i) => ({
    id: `a${String(i + 1)}`,
    text: t,
    aliases: [],
    points: null,
    rank: null,
  })),
};

let seq = 0;
const ctx = (role: 'host' | 'system' = 'host') => ({
  now: 1_000_000,
  actor: { role } as const,
  random: () => 0.42,
  newId: () => `id-${String(++seq)}`,
});

/** Echter Engine-Zustand: Spiel anlegen, Kommandos anwenden. Wirft bei abgelehnten Kommandos. */
export function gameState(
  players: string[],
  commands: Command[] = [],
  config: Partial<GameConfig> = {},
): GameState {
  let s = createGame({
    id: 'g1',
    config: { ...DEFAULT_GAME_CONFIG, ...config },
    questions: [Q_FARBEN, { ...Q_FARBEN, id: 'q2' }],
    now: 1_000_000,
  });
  const all: Command[] = [
    ...players.map((name, i) => ({
      type: 'player.add' as const,
      playerId: `p${String(i + 1)}`,
      name,
      avatarSeed: name,
    })),
    ...commands,
  ];
  for (const c of all) {
    const r = apply(s, c, ctx(c.type === 'player.add' ? 'system' : 'host'));
    if (!r.ok) throw new Error(`${c.type}: ${r.error}`);
    s = r.state;
  }
  return s;
}

export function hostView(
  players: string[],
  commands: Command[] = [],
  config: Partial<GameConfig> = {},
): HostView {
  return projectHost(gameState(players, commands, config));
}
