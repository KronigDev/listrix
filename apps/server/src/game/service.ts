import { randomUUID } from 'node:crypto';
import {
  apply,
  createGame,
  type Actor,
  type Command,
  type DomainEvent,
  type GameState,
  type TimerIntent,
} from '@listrix/game-engine';
import type { ErrorCode, GameConfig, Question } from '@listrix/shared';
import { and, eq, sql } from 'drizzle-orm';
import type { Db, Executor } from '../db/pool.ts';
import { answerAttempts, gameEvents, gameSessions, scoreTransactions } from '../db/schema.ts';
import { RoomQueue } from './queue.ts';

export type ExecuteError = ErrorCode | 'UNAVAILABLE' | 'DUPLICATE_ACTION';
export type ExecuteResult =
  { ok: true; version: number } | { ok: false; error: ExecuteError; message?: string };

export interface ExecuteInput {
  roomId: string;
  actor: Actor;
  actorRef: string | null;
  actionId: string;
  command: Command;
  now?: number;
}

export interface Committed {
  roomId: string;
  gameId: string;
  state: GameState;
  timer: TimerIntent;
  events: DomainEvent[];
  /** null bei serverseitigen Lobby-Änderungen. */
  command: Command | null;
}

export interface GameServiceDeps {
  db: Db;
  now: () => number;
  random: () => number;
  log: { error(obj: unknown, msg: string): void };
  onCommitted?: (c: Committed) => void | Promise<void>;
}

export interface ActiveGame {
  id: string;
  state: GameState;
  questionSetVersionId: string | null;
}

type StoredResult = { ok: true; version: number } | { ok: false; error: ExecuteError; message?: string };

/**
 * Autoritativer Spielbetrieb: Warteschlange pro Raum → Transaktion mit Zeilensperre →
 * Idempotenzprüfung → Engine → Persistenz → COMMIT → erst dann Benachrichtigung.
 */
export class GameService {
  readonly queue = new RoomQueue();
  readonly #deps: GameServiceDeps;

  constructor(deps: GameServiceDeps) {
    this.#deps = deps;
  }

  set onCommitted(fn: GameServiceDeps['onCommitted']) {
    this.#deps.onCommitted = fn;
  }

  async active(roomId: string, db: Executor = this.#deps.db): Promise<ActiveGame | null> {
    const [g] = await db
      .select({ id: gameSessions.id, state: gameSessions.state, v: gameSessions.questionSetVersionId })
      .from(gameSessions)
      .where(and(eq(gameSessions.roomId, roomId), eq(gameSessions.status, 'active')))
      .limit(1);
    return g ? { id: g.id, state: g.state as GameState, questionSetVersionId: g.v } : null;
  }

  /** Legt ein neues Spiel in der Lobby an; optional mit bereits bekannten Spielern. */
  async createGameForRoom(
    tx: Executor,
    input: {
      roomId: string;
      questionSetVersionId: string;
      config: GameConfig;
      questions: Question[];
      players?: { id: string; name: string; avatarSeed: string }[];
      version?: number;
    },
  ): Promise<GameState> {
    const now = this.#deps.now();
    let state = createGame({ id: randomUUID(), config: input.config, questions: input.questions, now });
    for (const p of input.players ?? []) {
      const r = apply(
        state,
        { type: 'player.add', playerId: p.id, name: p.name, avatarSeed: p.avatarSeed },
        { now, actor: { role: 'system' }, random: this.#deps.random, newId: randomUUID },
      );
      if (r.ok) state = r.state;
    }
    if (input.version !== undefined) state = { ...state, version: input.version };
    await tx.insert(gameSessions).values({
      id: state.id,
      roomId: input.roomId,
      questionSetVersionId: input.questionSetVersionId,
      state,
      version: state.version,
      status: 'active',
      createdAt: new Date(now),
      updatedAt: new Date(now),
    });
    return state;
  }

  /**
   * Ersetzt den Lobby-Zustand serverseitig (z. B. neue Konfiguration oder neues Fragenset).
   * Läuft in der Raum-Warteschlange; `mutate` erhält den gesperrten Zustand.
   */
  async replaceLobby(
    roomId: string,
    mutate: (tx: Executor, game: ActiveGame) => Promise<{ state: GameState; questionSetVersionId?: string }>,
  ): Promise<GameState> {
    const committed = await this.queue.run(roomId, () =>
      this.#deps.db.transaction(async (tx) => {
        const game = await this.#lock(tx, roomId);
        if (!game) return null;
        const next = await mutate(tx, game);
        await tx
          .update(gameSessions)
          .set({
            state: next.state,
            version: next.state.version,
            updatedAt: new Date(this.#deps.now()),
            ...(next.questionSetVersionId ? { questionSetVersionId: next.questionSetVersionId } : {}),
          })
          .where(eq(gameSessions.id, game.id));
        return { gameId: game.id, state: next.state };
      }),
    );
    if (!committed) throw new Error('no active game');
    await this.#notify({
      roomId,
      gameId: committed.gameId,
      state: committed.state,
      timer: { kind: 'none' },
      events: [],
      command: null,
    });
    return committed.state;
  }

  async #lock(tx: Executor, roomId: string): Promise<ActiveGame | null> {
    const r = await tx.execute<{ id: string; state: GameState; v: string | null }>(
      sql`select id, state, question_set_version_id as v from ${gameSessions} where room_id = ${roomId} and status = 'active' for update`,
    );
    const g = r.rows[0];
    return g ? { id: g.id, state: g.state, questionSetVersionId: g.v } : null;
  }

  async execute(input: ExecuteInput): Promise<ExecuteResult> {
    return this.queue.run(input.roomId, async () => {
      const out: { committed: Committed | null } = { committed: null };
      let result: StoredResult;
      try {
        result = await this.#deps.db.transaction(async (tx) => {
          const game = await this.#lock(tx, input.roomId);
          if (!game) return { ok: false, error: 'NOT_FOUND' } as const;
          const [dup] = await tx
            .select({ result: gameEvents.result })
            .from(gameEvents)
            .where(and(eq(gameEvents.gameId, game.id), eq(gameEvents.actionId, input.actionId)))
            .limit(1);
          if (dup) return dup.result as StoredResult;

          const now = input.now ?? this.#deps.now();
          const r = apply(game.state, input.command, {
            now,
            actor: input.actor,
            random: this.#deps.random,
            newId: randomUUID,
          });
          const stored: StoredResult = r.ok
            ? { ok: true, version: r.state.version }
            : { ok: false, error: r.error, ...(r.message ? { message: r.message } : {}) };
          const [ev] = await tx
            .insert(gameEvents)
            .values({
              gameId: game.id,
              version: r.ok ? r.state.version : game.state.version,
              actionId: input.actionId,
              actorType: input.actor.role,
              actorId: input.actorRef,
              commandType: input.command.type.slice(0, 40),
              payload: input.command,
              result: { ...stored, ...(r.ok ? { events: r.events } : {}) },
              createdAt: new Date(now),
            })
            .returning({ id: gameEvents.id });
          if (!r.ok) return stored;

          const status =
            r.state.phase === 'finished' ? 'finished' : r.state.phase === 'aborted' ? 'aborted' : 'active';
          await tx
            .update(gameSessions)
            .set({
              state: r.state,
              version: r.state.version,
              status,
              updatedAt: new Date(now),
              ...(status === 'active' ? {} : { finishedAt: new Date(now) }),
            })
            .where(eq(gameSessions.id, game.id));
          const deltas = r.scoreDeltas.filter((d) => d.delta !== 0);
          if (deltas.length > 0) {
            await tx.insert(scoreTransactions).values(
              deltas.map((d) => ({
                gameId: game.id,
                playerId: d.playerId,
                delta: d.delta,
                reason: d.reason,
                roundIndex: d.roundIndex,
                attemptId: d.attemptId,
                eventId: ev?.id ?? null,
                createdAt: new Date(now),
              })),
            );
          }
          await this.#upsertAttempts(tx, game.id, r.state);
          out.committed = {
            roomId: input.roomId,
            gameId: game.id,
            state: r.state,
            timer: r.timer,
            events: r.events,
            command: input.command,
          };
          return stored;
        });
      } catch (err) {
        this.#deps.log.error(
          { err, roomId: input.roomId, command: input.command.type },
          'game command failed',
        );
        return { ok: false, error: 'UNAVAILABLE' };
      }
      if (out.committed) await this.#notify(out.committed);
      return result;
    });
  }

  async #notify(c: Committed): Promise<void> {
    try {
      await this.#deps.onCommitted?.(c);
    } catch (err) {
      this.#deps.log.error({ err, roomId: c.roomId }, 'post-commit hook failed');
    }
  }

  async #upsertAttempts(tx: Executor, gameId: string, state: GameState): Promise<void> {
    const round = state.round;
    if (!round || round.attempts.length === 0) return;
    await tx
      .insert(answerAttempts)
      .values(
        round.attempts.map((a) => ({
          id: a.id,
          gameId,
          playerId: a.playerId,
          roundIndex: round.index,
          text: a.text.slice(0, 200),
          source: a.source,
          verdict: a.verdict,
          answerId: a.answerId,
          points: a.points,
          at: new Date(a.at),
        })),
      )
      .onConflictDoUpdate({
        target: answerAttempts.id,
        set: {
          verdict: sql`excluded.verdict`,
          answerId: sql`excluded.answer_id`,
          points: sql`excluded.points`,
        },
      });
  }
}
