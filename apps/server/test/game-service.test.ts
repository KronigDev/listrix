import { randomUUID } from 'node:crypto';
import type { Command, GameState } from '@listrix/game-engine';
import { eq } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { createDb } from '../src/db/pool.ts';
import { roomParticipants } from '../src/db/schema.ts';
import { GameService, type Committed } from '../src/game/service.ts';
import { NotesService } from '../src/game/notes.ts';
import { TimerScheduler } from '../src/game/timers.ts';
import { importFile, publishSet, replaceQuestions } from '../src/question-sets/service.ts';
import { RoomService } from '../src/rooms/service.ts';
import { createUser, fakeClock, testConfig, type Clock } from './helpers/app.ts';
import { createTestDatabase, type TestDatabase } from './helpers/db.ts';
import { sampleFile } from './helpers/fixtures.ts';

let t: TestDatabase;
let clock: Clock;
let games: GameService;
let rooms: RoomService;
let hostId: string;
let setId: string;
const committed: Committed[] = [];
const silent = { error: () => undefined };

beforeAll(async () => {
  t = await createTestDatabase();
  clock = fakeClock();
  games = new GameService({ db: t.db.db, now: clock.fn, random: Math.random, log: silent });
  games.onCommit((c) => {
    committed.push(c);
  });
  rooms = new RoomService({ db: t.db.db, config: testConfig(), games, now: clock.fn, random: Math.random });
  hostId = await createUser(t, 'host', 'moderator');
  setId = await importFile(t.db.db, hostId, sampleFile());
  await publishSet(t.db.db, null, setId);
});
afterAll(async () => {
  await t.drop();
});

const host = { id: '', role: 'moderator' as const };

interface Table {
  roomId: string;
  players: string[];
  state(): Promise<GameState>;
  host(cmd: Command, actionId?: string): ReturnType<GameService['execute']>;
  player(id: string, cmd: Command): ReturnType<GameService['execute']>;
}

async function table(config: Record<string, unknown> = {}, names = ['Anna', 'Ben']): Promise<Table> {
  host.id = hostId;
  const room = await rooms.createRoom(host, {
    name: 'Tisch',
    questionSetId: setId,
    config,
    spectatorsEnabled: false,
  });
  const players: string[] = [];
  for (const [i, name] of names.entries()) {
    const j = await rooms.join(room.code, `10.7.0.${String(i)}`, { name, avatarSeed: name });
    players.push(j.participantId);
  }
  const state = async () => {
    const g = await games.active(room.id);
    if (g) return g.state;
    const r = await t.db.pool.query<{ state: GameState }>(
      'SELECT state FROM listrix.game_sessions WHERE room_id = $1 ORDER BY created_at DESC LIMIT 1',
      [room.id],
    );
    return r.rows[0]?.state as GameState;
  };
  return {
    roomId: room.id,
    players,
    state,
    async host(cmd, actionId = randomUUID()) {
      const s = await state();
      return games.execute({
        roomId: room.id,
        actor: { role: 'host' },
        actorRef: hostId,
        actionId,
        command: { ...cmd, expectedVersion: s.version },
      });
    },
    player(id, cmd) {
      return games.execute({
        roomId: room.id,
        actor: { role: 'player', playerId: id },
        actorRef: id,
        actionId: randomUUID(),
        command: cmd,
      });
    },
  };
}

async function toAnswering(tb: Table): Promise<void> {
  expect(await games.startGame(tb.roomId)).toMatchObject({ ok: true });
  for (const type of ['round.intro', 'thinking.start', 'thinking.end', 'turns.open'] as const) {
    expect(await tb.host({ type })).toMatchObject({ ok: true });
  }
  expect(await tb.host({ type: 'turn.start', playerId: tb.players[0] ?? '' })).toMatchObject({ ok: true });
}

async function rows<T extends pg.QueryResultRow>(sql: string, params: unknown[]): Promise<T[]> {
  return (await t.db.pool.query<T>(sql, params)).rows;
}

describe('commands', () => {
  test('a full answer cycle is persisted with score and attempt rows', async () => {
    const tb = await table();
    await toAnswering(tb);
    const s = await tb.state();
    const rot = s.questions[0]?.answers.find((a) => a.text === 'Rot')?.id ?? '';
    expect(
      await tb.player(tb.players[0] ?? '', { type: 'answer.submit', text: 'rot', noteItemId: null }),
    ).toMatchObject({ ok: true });
    expect(await tb.host({ type: 'answer.judge', verdict: 'correct', answerId: rot })).toMatchObject({
      ok: true,
    });
    const after = await tb.state();
    expect(after.players.find((p) => p.id === tb.players[0])?.score).toBe(1);
    const game = after.id;
    expect(
      await rows('SELECT player_id, delta, reason FROM listrix.score_transactions WHERE game_id = $1', [
        game,
      ]),
    ).toEqual([{ player_id: tb.players[0], delta: 1, reason: 'correct' }]);
    expect(
      await rows('SELECT verdict, answer_id FROM listrix.answer_attempts WHERE game_id = $1', [game]),
    ).toEqual([{ verdict: 'correct', answer_id: rot }]);
    const room = await rows<{ status: string }>('SELECT status FROM listrix.rooms WHERE id = $1', [
      tb.roomId,
    ]);
    expect(room[0]?.status).toBe('playing');
  });

  test('host commands must carry expectedVersion', async () => {
    const tb = await table();
    const r = await games.execute({
      roomId: tb.roomId,
      actor: { role: 'host' },
      actorRef: hostId,
      actionId: randomUUID(),
      command: { type: 'game.start' },
    });
    expect(r).toMatchObject({ ok: false, error: 'INVALID_PAYLOAD' });
  });

  test('concurrent judge books once', async () => {
    const tb = await table();
    await toAnswering(tb);
    await tb.player(tb.players[0] ?? '', { type: 'answer.submit', text: 'Gelb', noteItemId: null });
    const s = await tb.state();
    const gelb = s.questions[0]?.answers.find((a) => a.text === 'Gelb')?.id ?? '';
    const cmd: Command = {
      type: 'answer.judge',
      verdict: 'correct',
      answerId: gelb,
      expectedVersion: s.version,
    };
    const [a, b] = await Promise.all([
      games.execute({
        roomId: tb.roomId,
        actor: { role: 'host' },
        actorRef: hostId,
        actionId: randomUUID(),
        command: cmd,
      }),
      games.execute({
        roomId: tb.roomId,
        actor: { role: 'host' },
        actorRef: hostId,
        actionId: randomUUID(),
        command: cmd,
      }),
    ]);
    expect([a.ok, b.ok].sort()).toEqual([false, true]);
    expect([a, b].find((x) => !x.ok)).toMatchObject({ error: 'STALE_VERSION' });
    expect(await rows('SELECT delta FROM listrix.score_transactions WHERE game_id = $1', [s.id])).toEqual([
      { delta: 2 },
    ]);
  });

  test('a repeated action id returns the stored result and is recorded once', async () => {
    const tb = await table();
    await games.startGame(tb.roomId);
    const id = randomUUID();
    const s = await tb.state();
    const cmd: Command = { type: 'round.intro', expectedVersion: s.version };
    const first = await games.execute({
      roomId: tb.roomId,
      actor: { role: 'host' },
      actorRef: hostId,
      actionId: id,
      command: cmd,
    });
    const second = await games.execute({
      roomId: tb.roomId,
      actor: { role: 'host' },
      actorRef: hostId,
      actionId: id,
      command: cmd,
    });
    expect(second).toEqual(first);
    expect(
      await rows('SELECT count(*)::int AS n FROM listrix.game_events WHERE action_id = $1', [id]),
    ).toEqual([{ n: 1 }]);
    const failId = randomUUID();
    const f1 = await games.execute({
      roomId: tb.roomId,
      actor: { role: 'host' },
      actorRef: hostId,
      actionId: failId,
      command: { type: 'game.start', expectedVersion: 0 },
    });
    const f2 = await games.execute({
      roomId: tb.roomId,
      actor: { role: 'host' },
      actorRef: hostId,
      actionId: failId,
      command: { type: 'game.start', expectedVersion: 0 },
    });
    expect(f1.ok).toBe(false);
    expect(f2).toEqual(f1);
  });

  test('retrying an action whose COMMIT was ambiguous re-publishes the current state and re-arms the timer', async () => {
    const tb = await table();
    await games.startGame(tb.roomId);
    for (const type of ['round.intro', 'thinking.start', 'thinking.end', 'turns.open'] as const) {
      expect(await tb.host({ type })).toMatchObject({ ok: true });
    }
    // Erster Versuch: COMMIT gelingt, aber die Bestätigung samt Broadcast geht verloren (z. B. Verbindungsabbruch).
    const lost = new GameService({ db: t.db.db, now: clock.fn, random: Math.random, log: silent });
    const actionId = randomUUID();
    const cmd: Command = {
      type: 'turn.start',
      playerId: tb.players[0] ?? '',
      expectedVersion: (await tb.state()).version,
    };
    const first = await lost.execute({
      roomId: tb.roomId,
      actor: { role: 'host' },
      actorRef: hostId,
      actionId,
      command: cmd,
    });
    expect(first).toMatchObject({ ok: true });
    const current = await tb.state();
    expect(current.timer?.running).toBe(true);
    expect(current.timer?.deadlineAt).toEqual(expect.any(Number));

    committed.length = 0;
    const retry = await games.execute({
      roomId: tb.roomId,
      actor: { role: 'host' },
      actorRef: hostId,
      actionId,
      command: cmd,
    });
    expect(retry).toEqual(first);
    expect(committed).toHaveLength(1);
    expect(committed[0]?.state.version).toBe(current.version);
    expect(committed[0]?.events).toEqual([]);
    expect(committed[0]?.timer).toEqual({
      kind: 'set',
      deadlineAt: current.timer?.deadlineAt,
      version: current.version,
    });
  });

  test('db failure is not acknowledged', async () => {
    const tb = await table();
    const before = (await tb.state()).version;
    const owner = new pg.Client({ connectionString: t.ownerUrl });
    await owner.connect();
    await owner.query('BEGIN');
    await owner.query('LOCK TABLE listrix.game_events IN ACCESS EXCLUSIVE MODE');
    const slowDb = createDb(t.url, { statementTimeoutMs: 300 });
    const flaky = new GameService({ db: slowDb.db, now: clock.fn, random: Math.random, log: silent });
    let notified = 0;
    flaky.onCommit(() => {
      notified++;
    });
    const r = await flaky.execute({
      roomId: tb.roomId,
      actor: { role: 'host' },
      actorRef: hostId,
      actionId: randomUUID(),
      command: { type: 'game.start', expectedVersion: before },
    });
    await owner.query('ROLLBACK');
    await owner.end();
    await slowDb.close();
    expect(r).toEqual({ ok: false, error: 'UNAVAILABLE' });
    expect(notified).toBe(0);
    expect((await tb.state()).version).toBe(before);
  });

  test('score ledger matches state scores after a random sequence', async () => {
    const tb = await table({}, ['Anna', 'Ben', 'Cem']);
    await games.startGame(tb.roomId);
    let seed = 42;
    const rnd = () => {
      seed = (seed * 1103515245 + 12345) % 2 ** 31;
      return seed / 2 ** 31;
    };
    const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)] as T;
    for (let i = 0; i < 250; i++) {
      const s = await tb.state();
      if (s.phase === 'finished') break;
      const q = s.round ? s.questions[s.round.questionIndex] : undefined;
      const answerId = q ? pick(q.answers).id : null;
      const p = pick(tb.players);
      const options: (() => Promise<unknown>)[] = [
        () =>
          tb.host({
            type: pick([
              'round.intro',
              'thinking.start',
              'thinking.end',
              'turns.open',
              'round.end',
              'reveal.all',
              'standings.show',
              'round.next',
              'turn.skip',
              'undo',
            ] as const),
          }),
        () => tb.host({ type: 'turn.start', playerId: p }),
        () =>
          tb.player(s.round?.activePlayerId ?? p, {
            type: 'answer.submit',
            text: q ? pick(q.answers).text : 'x',
            noteItemId: null,
          }),
        () =>
          tb.host({
            type: 'answer.judge',
            verdict: pick(['correct', 'wrong', 'duplicate'] as const),
            answerId,
          }),
        () => tb.host({ type: 'score.adjust', playerId: p, delta: pick([-2, -1, 1, 3]), reason: 'Bonus' }),
      ];
      await pick(options)();
    }
    const s = await tb.state();
    const ledger = await rows<{ player_id: string; total: number }>(
      'SELECT player_id, sum(delta)::int AS total FROM listrix.score_transactions WHERE game_id = $1 GROUP BY player_id',
      [s.id],
    );
    for (const pl of s.players) {
      expect(ledger.find((l) => l.player_id === pl.id)?.total ?? 0, pl.name).toBe(pl.score);
    }
    const events = await rows<{ n: number }>(
      'SELECT count(*)::int AS n FROM listrix.game_events WHERE game_id = $1',
      [s.id],
    );
    expect(events[0]?.n).toBeGreaterThan(50);
  }, 180_000); // bis zu 250 Spielaktionen nacheinander: unter Docker-Last weit über testTimeout

  test('finishing a game writes history and updates the room', async () => {
    const tb = await table({ rounds: 1 });
    await toAnswering(tb);
    expect(await tb.host({ type: 'game.end' })).toMatchObject({ ok: true });
    const history = await rows<{ room_name: string; question_set_title: string; mode: string }>(
      'SELECT room_name, question_set_title, mode FROM listrix.game_history WHERE host_user_id = $1',
      [hostId],
    );
    expect(history).toContainEqual({ room_name: 'Tisch', question_set_title: 'Farben', mode: 'classic' });
    const room = await rows<{ status: string }>('SELECT status FROM listrix.rooms WHERE id = $1', [
      tb.roomId,
    ]);
    expect(room[0]?.status).toBe('finished');
    expect(await games.active(tb.roomId)).toBeNull();
  });

  test('the game keeps its snapshot when the set is edited later', async () => {
    const tb = await table();
    await games.startGame(tb.roomId);
    const before = (await tb.state()).questions;
    await replaceQuestions(
      t.db.db,
      { id: hostId, role: 'moderator' },
      setId,
      sampleFile().questions.slice(0, 1),
    );
    await publishSet(t.db.db, null, setId);
    expect((await tb.state()).questions).toEqual(before);
    await replaceQuestions(t.db.db, { id: hostId, role: 'moderator' }, setId, sampleFile().questions);
    await publishSet(t.db.db, null, setId);
  });

  test('starting picks up a newer published version while still in the lobby', async () => {
    const tb = await table();
    const fresh = sampleFile().questions.map((q, i) => (i === 0 ? { ...q, prompt: 'Neue Frage' } : q));
    await replaceQuestions(t.db.db, { id: hostId, role: 'moderator' }, setId, fresh);
    await publishSet(t.db.db, null, setId);
    await games.startGame(tb.roomId);
    const s = await tb.state();
    expect(s.questions[0]?.prompt).toBe('Neue Frage');
    expect(s.players).toHaveLength(2);
  });
});

describe('timers', () => {
  test('an expired answer timer is executed by the scheduler and moves the turn', async () => {
    const pending: { ms: number; fn: () => void }[] = [];
    const timers = new TimerScheduler({
      games,
      now: clock.fn,
      setTimer: (fn, ms) => {
        const h = { ms, fn };
        pending.push(h);
        return h;
      },
      clearTimer: (h) => {
        const i = pending.indexOf(h as { ms: number; fn: () => void });
        if (i >= 0) pending.splice(i, 1);
      },
      log: silent,
    });
    const tb = await table({ answerSeconds: 30, timeoutBehavior: 'auto' });
    await toAnswering(tb);
    const s = await tb.state();
    timers.apply(
      tb.roomId,
      s.timer ? { kind: 'set', deadlineAt: s.timer.deadlineAt ?? 0, version: s.version } : { kind: 'clear' },
    );
    expect(pending).toHaveLength(1);
    expect(pending[0]?.ms).toBe(30_000);
    clock.advance(30_000);
    pending[0]?.fn();
    await timers.idle();
    const after = await tb.state();
    expect(after.round?.activePlayerId).not.toBe(tb.players[0]);
    expect(after.round?.attempts.at(-1)?.verdict).toBe('timeout');
    timers.clearAll();
  });

  test('a stale timer is dropped silently', async () => {
    const fired: unknown[] = [];
    const timers = new TimerScheduler({
      games,
      now: clock.fn,
      setTimer: (fn) => {
        fired.push(fn);
        return fn;
      },
      clearTimer: () => undefined,
      log: { error: (o: unknown) => fired.push(o) },
    });
    const tb = await table({ answerSeconds: 30 });
    await toAnswering(tb);
    timers.apply(tb.roomId, { kind: 'set', deadlineAt: clock.now, version: 1 });
    (fired[0] as () => void)();
    await timers.idle();
    expect(fired).toHaveLength(1);
  });
});

describe('private notes', () => {
  const item = (text: string, used = false) => ({ id: randomUUID(), text, used });

  test('editable while thinking, only used-toggle while locked, auto-marked on a correct answer', async () => {
    const notes = new NotesService({ db: t.db.db, games });
    const tb = await table({ lockNotesAfterThinking: true });
    const me = tb.players[0] ?? '';
    await games.startGame(tb.roomId);
    await tb.host({ type: 'round.intro' });
    await tb.host({ type: 'thinking.start' });
    const a = item('Rot');
    const b = item('Lila');
    expect(await notes.update(tb.roomId, me, [a, b])).toMatchObject({ ok: true });
    expect(await notes.get(tb.roomId, me)).toEqual([a, b]);
    await tb.host({ type: 'thinking.end' });
    expect(await notes.update(tb.roomId, me, [a, { ...b, text: 'Grün' }])).toEqual({
      ok: false,
      error: 'NOTES_LOCKED',
    });
    expect(await notes.update(tb.roomId, me, [a, item('neu')])).toEqual({ ok: false, error: 'NOTES_LOCKED' });
    expect(await notes.update(tb.roomId, me, [a, { ...b, used: true }])).toMatchObject({ ok: true });
    await tb.host({ type: 'turns.open' });
    await tb.host({ type: 'turn.start', playerId: me });
    await tb.player(me, { type: 'answer.submit', text: 'Rot', noteItemId: a.id });
    const s = await tb.state();
    const rot = s.questions[0]?.answers.find((x) => x.text === 'Rot')?.id ?? '';
    await tb.host({ type: 'answer.judge', verdict: 'correct', answerId: rot });
    expect(await notes.get(tb.roomId, me)).toEqual([
      { ...a, used: true },
      { ...b, used: true },
    ]);
  });

  test('rejects invalid items and more than 200 entries', async () => {
    const notes = new NotesService({ db: t.db.db, games });
    const tb = await table();
    const me = tb.players[0] ?? '';
    await games.startGame(tb.roomId);
    await tb.host({ type: 'round.intro' });
    expect(
      await notes.update(
        tb.roomId,
        me,
        Array.from({ length: 201 }, () => item('x')),
      ),
    ).toMatchObject({ ok: false, error: 'INVALID_PAYLOAD' });
    expect(await notes.update(tb.roomId, me, [{ id: 'nope', text: '', used: false }])).toMatchObject({
      ok: false,
      error: 'INVALID_PAYLOAD',
    });
  });

  test('a new round starts with an empty list', async () => {
    const notes = new NotesService({ db: t.db.db, games });
    const tb = await table({ rounds: 2 });
    const me = tb.players[0] ?? '';
    await games.startGame(tb.roomId);
    await tb.host({ type: 'round.intro' });
    await notes.update(tb.roomId, me, [item('Runde 1')]);
    await tb.host({ type: 'round.skip' });
    expect((await tb.state()).phase).toBe('round_prep');
    expect(await notes.get(tb.roomId, me)).toHaveLength(1);
    await tb.host({ type: 'round.intro' });
    expect(await notes.get(tb.roomId, me)).toEqual([]);
  });

  test('notes are not editable in the lobby and are per player', async () => {
    const notes = new NotesService({ db: t.db.db, games });
    const tb = await table();
    expect(await notes.update(tb.roomId, tb.players[0] ?? '', [item('x')])).toEqual({
      ok: false,
      error: 'NOTES_LOCKED',
    });
    await games.startGame(tb.roomId);
    await tb.host({ type: 'round.intro' });
    await notes.update(tb.roomId, tb.players[0] ?? '', [item('geheim')]);
    expect(await notes.get(tb.roomId, tb.players[1] ?? '')).toEqual([]);
  });
});

describe('leaving a room', () => {
  async function participantRow(id: string) {
    const [p] = await t.db.db.select().from(roomParticipants).where(eq(roomParticipants.id, id));
    if (!p) throw new Error('participant missing');
    return p;
  }

  test('a participant whose removal from the game fails is not marked as gone', async () => {
    const tb = await table();
    const id = tb.players[0] ?? '';
    const failing = {
      execute: () => Promise.resolve({ ok: false, error: 'UNAVAILABLE' }),
      onCommit: () => undefined,
    } as unknown as GameService;
    const flaky = new RoomService({
      db: t.db.db,
      config: testConfig(),
      games: failing,
      now: clock.fn,
      random: Math.random,
    });
    await expect(flaky.leave(await participantRow(id))).rejects.toMatchObject({ code: 'UNAVAILABLE' });
    expect((await participantRow(id)).kickedAt).toBeNull();
    expect((await tb.state()).players.map((p) => p.id)).toContain(id);

    await rooms.leave(await participantRow(id));
    expect((await participantRow(id)).kickedAt).not.toBeNull();
    expect((await tb.state()).players.map((p) => p.id)).not.toContain(id);
  });

  test('without an active game leaving still ends the participation', async () => {
    const tb = await table();
    const id = tb.players[1] ?? '';
    await t.db.pool.query("UPDATE listrix.game_sessions SET status = 'aborted' WHERE room_id = $1", [
      tb.roomId,
    ]);
    await rooms.leave(await participantRow(id));
    expect((await participantRow(id)).kickedAt).not.toBeNull();
  });
});
