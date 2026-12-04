import { randomUUID } from 'node:crypto';
import {
  apply,
  computeResults,
  createGame,
  type Actor,
  type Command,
  type DomainEvent,
  type GameState,
  type TimerIntent,
} from '@listrix/game-engine';
import type { ErrorCode, GameConfig, Question } from '@listrix/shared';
import { and, desc, eq, sql } from 'drizzle-orm';
import type { Db, Executor } from '../db/pool.ts';
import {
  answerAttempts,
  gameEvents,
  gameHistory,
  gameSessions,
  questionSets,
  questionSetVersions,
  rooms,
  scoreTransactions,
} from '../db/schema.ts';
import { buildGameSnapshot } from '../question-sets/service.ts';
import { markNotesUsed, resetNotesOnNewRound } from './notes.ts';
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
  actor: Actor | null;
}

export type CommitListener = (c: Committed) => void | Promise<void>;

export interface GameServiceDeps {
  db: Db;
  now: () => number;
  random: () => number;
  log: { error(obj: unknown, msg: string): void };
}

export interface ActiveGame {
  id: string;
  state: GameState;
  questionSetVersionId: string | null;
}

function storedResult(r: ExecuteResult): ExecuteResult {
  return r.ok
    ? { ok: true, version: r.version }
    : { ok: false, error: r.error, ...(r.message === undefined ? {} : { message: r.message }) };
}

/** Timer-Absicht, die den aktuellen Zustand absichert: laufende Frist (neu) planen, sonst nichts. */
function timerFor(state: GameState): TimerIntent {
  const t = state.timer;
  return t?.running && t.deadlineAt !== null
    ? { kind: 'set', deadlineAt: t.deadlineAt, version: state.version }
    : { kind: 'none' };
}

/** Erneute Veröffentlichung des aktuellen Zustands ohne Ereignisse (keine doppelten Animationen). */
function republish(roomId: string, game: ActiveGame): Committed {
  return {
    roomId,
    gameId: game.id,
    state: game.state,
    timer: timerFor(game.state),
    events: [],
    command: null,
    actor: null,
  };
}

/**
 * Autoritativer Spielbetrieb: Warteschlange pro Raum → Transaktion mit Zeilensperre →
 * Idempotenzprüfung → Engine → Persistenz → COMMIT → erst dann Benachrichtigung.
 */
export class GameService {
  readonly queue = new RoomQueue();
  readonly #deps: GameServiceDeps;
  readonly #listeners: CommitListener[] = [];

  constructor(deps: GameServiceDeps) {
    this.#deps = deps;
  }

  onCommit(fn: CommitListener): void {
    this.#listeners.push(fn);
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
    mutate: (
      tx: Executor,
      game: ActiveGame,
    ) => Promise<{ state: GameState; questionSetVersionId?: string } | null>,
  ): Promise<GameState | null> {
    // Benachrichtigung innerhalb der Warteschlange: Broadcasts eines Raums erreichen Clients in Commit-Reihenfolge.
    const committed = await this.queue.run(roomId, async () => {
      const c = await this.#replaceLobbyTx(roomId, mutate);
      if (c) {
        await this.#notify({
          roomId,
          gameId: c.gameId,
          state: c.state,
          timer: { kind: 'none' },
          events: [],
          command: null,
          actor: null,
        });
      }
      return c;
    });
    return committed?.state ?? null;
  }

  #replaceLobbyTx(
    roomId: string,
    mutate: (
      tx: Executor,
      game: ActiveGame,
    ) => Promise<{ state: GameState; questionSetVersionId?: string } | null>,
  ) {
    return this.#deps.db.transaction(async (tx) => {
      const game = await this.#lock(tx, roomId);
      if (!game) return null;
      const next = await mutate(tx, game);
      if (!next) return null;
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
    });
  }

  /**
   * Startet das Spiel. Liegt inzwischen eine neuere veröffentlichte Version des Sets vor,
   * wird der Lobby-Snapshot vorher aktualisiert (Spieler bleiben erhalten).
   */
  async startGame(
    roomId: string,
    actorRef: string | null = null,
    opts: { actionId?: string; expectedVersion?: number } = {},
  ): Promise<ExecuteResult> {
    const before = await this.active(roomId);
    if (!before) return { ok: false, error: 'NOT_FOUND' };
    // Wiederholungen bereits ausgeführter Aktionen und Starts außerhalb der Lobby gehen direkt an execute.
    const inLobby = before.state.phase === 'lobby';
    if (inLobby && opts.expectedVersion !== undefined && opts.expectedVersion !== before.state.version) {
      const replay = await this.execute({
        roomId,
        actor: { role: 'host' },
        actorRef,
        actionId: opts.actionId ?? randomUUID(),
        command: { type: 'game.start', expectedVersion: opts.expectedVersion },
      });
      return replay;
    }
    if (!inLobby) {
      return this.execute({
        roomId,
        actor: { role: 'host' },
        actorRef,
        actionId: opts.actionId ?? randomUUID(),
        command: { type: 'game.start', expectedVersion: opts.expectedVersion ?? before.state.version },
      });
    }
    await this.replaceLobby(roomId, async (tx, game) => {
      if (game.state.phase !== 'lobby' || !game.questionSetVersionId) return null;
      if (game.state.version !== before.state.version) return null;
      const [current] = await tx
        .select({ setId: questionSetVersions.setId, no: questionSetVersions.versionNo })
        .from(questionSetVersions)
        .where(eq(questionSetVersions.id, game.questionSetVersionId));
      if (!current) return null;
      const [latest] = await tx
        .select({ id: questionSetVersions.id, no: questionSetVersions.versionNo })
        .from(questionSetVersions)
        .where(eq(questionSetVersions.setId, current.setId))
        .orderBy(desc(questionSetVersions.versionNo))
        .limit(1);
      if (!latest || latest.no <= current.no) return null;
      const questions = await buildGameSnapshot(tx, latest.id, { shuffle: false, random: this.#deps.random });
      const fresh = createGame({
        id: game.state.id,
        config: game.state.config,
        questions,
        now: this.#deps.now(),
      });
      return {
        state: { ...fresh, players: game.state.players, version: game.state.version + 1 },
        questionSetVersionId: latest.id,
      };
    });
    const game = await this.active(roomId);
    if (!game) return { ok: false, error: 'NOT_FOUND' };
    // Eine Snapshot-Auffrischung erhöht die Version um genau 1; das gilt nicht als veraltete Ansicht.
    const refreshed = game.state.version === before.state.version + 1;
    const expected =
      opts.expectedVersion === undefined || refreshed ? game.state.version : opts.expectedVersion;
    return this.execute({
      roomId,
      actor: { role: 'host' },
      actorRef,
      actionId: opts.actionId ?? randomUUID(),
      command: { type: 'game.start', expectedVersion: expected },
    });
  }

  /** Sendet den aktuellen Zustand erneut an alle Listener (z. B. nach einem Neustart des Spiels) und räumt Timer ab. */
  async publishCurrent(roomId: string): Promise<void> {
    await this.queue.run(roomId, async () => {
      const game = await this.active(roomId);
      if (!game) return;
      await this.#notify({
        roomId,
        gameId: game.id,
        state: game.state,
        timer: { kind: 'clear' },
        events: [],
        command: null,
        actor: null,
      });
    });
  }

  async #lock(tx: Executor, roomId: string): Promise<ActiveGame | null> {
    const r = await tx.execute<{ id: string; state: GameState; v: string | null }>(
      sql`select id, state, question_set_version_id as v from ${gameSessions} where room_id = ${roomId} and status = 'active' for update`,
    );
    const g = r.rows[0];
    return g ? { id: g.id, state: g.state, questionSetVersionId: g.v } : null;
  }

  async execute(input: ExecuteInput): Promise<ExecuteResult> {
    if (input.actor.role === 'host' && input.command.expectedVersion === undefined) {
      return {
        ok: false,
        error: 'INVALID_PAYLOAD',
        message: 'expectedVersion ist für Regie-Aktionen Pflicht',
      };
    }
    return this.queue.run(input.roomId, async () => {
      const out: { committed: Committed | null } = { committed: null };
      let result: ExecuteResult;
      try {
        result = await this.#deps.db.transaction(async (tx) => {
          const game = await this.#lock(tx, input.roomId);
          if (!game) return { ok: false, error: 'NOT_FOUND' } as const;
          const [dup] = await tx
            .select({ result: gameEvents.result })
            .from(gameEvents)
            .where(and(eq(gameEvents.gameId, game.id), eq(gameEvents.actionId, input.actionId)))
            .limit(1);
          if (dup) {
            const replay = storedResult(dup.result as ExecuteResult);
            // Idempotente Wiederholung einer erfolgreichen Aktion: Der erste Versuch kann committet haben, ohne dass
            // Broadcast und Timer stattfanden (mehrdeutiges COMMIT). Den aktuellen Stand erneut veröffentlichen.
            if (replay.ok) out.committed = republish(input.roomId, game);
            return replay;
          }

          const now = input.now ?? this.#deps.now();
          const r = apply(game.state, input.command, {
            now,
            actor: input.actor,
            random: this.#deps.random,
            newId: randomUUID,
          });
          const stored: ExecuteResult = r.ok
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

          await this.#persist(tx, input.roomId, game, r.state, now);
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
          await markNotesUsed(tx, game.id, game.state, r.state);
          await resetNotesOnNewRound(tx, game.id, game.state, r.state);
          out.committed = {
            roomId: input.roomId,
            gameId: game.id,
            state: r.state,
            timer: r.timer,
            events: r.events,
            command: input.command,
            actor: input.actor,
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

  async #persist(
    tx: Executor,
    roomId: string,
    game: ActiveGame,
    state: GameState,
    now: number,
  ): Promise<void> {
    const status = state.phase === 'finished' ? 'finished' : state.phase === 'aborted' ? 'aborted' : 'active';
    await tx
      .update(gameSessions)
      .set({
        state,
        version: state.version,
        status,
        updatedAt: new Date(now),
        ...(status === 'active' ? {} : { finishedAt: new Date(now) }),
      })
      .where(eq(gameSessions.id, game.id));
    const roomStatus =
      status === 'finished'
        ? 'finished'
        : status === 'aborted'
          ? 'open'
          : state.phase === 'lobby'
            ? 'open'
            : 'playing';
    await tx
      .update(rooms)
      .set({ status: roomStatus, updatedAt: new Date(now) })
      .where(and(eq(rooms.id, roomId), sql`${rooms.status} <> 'closed'`));
    if (status === 'finished') await this.#writeHistory(tx, roomId, game, state, now);
  }

  async #writeHistory(
    tx: Executor,
    roomId: string,
    game: ActiveGame,
    state: GameState,
    now: number,
  ): Promise<void> {
    const [info] = await tx
      .select({ roomName: rooms.name, hostUserId: rooms.hostUserId, title: questionSets.title })
      .from(rooms)
      .leftJoin(questionSets, eq(questionSets.id, rooms.questionSetId))
      .where(eq(rooms.id, roomId));
    await tx.insert(gameHistory).values({
      gameId: game.id,
      roomName: info?.roomName ?? '',
      questionSetTitle: info?.title ?? '',
      hostUserId: info?.hostUserId ?? null,
      playedAt: new Date(now),
      mode: state.config.mode,
      rounds: state.roundsPlayed,
      results: computeResults(state),
    });
  }

  async #notify(c: Committed): Promise<void> {
    for (const fn of this.#listeners) {
      try {
        await fn(c);
      } catch (err) {
        this.#deps.log.error({ err, roomId: c.roomId }, 'post-commit hook failed');
      }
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
