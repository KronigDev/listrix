import { act, renderHook } from '@testing-library/react';
import { CLIENT_EVENTS, SERVER_EVENTS } from '@listrix/shared';
import { describe, expect, test, vi } from 'vitest';
import { offsetFromSamples } from '../src/lib/clock.ts';
import { GameClient, useGameSocket } from '../src/lib/socket.ts';
import { FakeSocket } from './fake-socket.ts';

type V = { gameId: string; version: number; phase: string };
const view = (version: number, gameId = 'g1'): V => ({ gameId, version, phase: 'lobby' });

function hostClient(sock = new FakeSocket()) {
  const client = new GameClient<V>({ kind: 'host', roomId: 'r1' }, () => sock, {
    ackTimeoutMs: 5000,
    syncSamples: 0,
  });
  return { client, sock };
}

describe('game socket', () => {
  test('older versions are ignored', () => {
    const { client, sock } = hostClient();
    sock.fire(SERVER_EVENTS.state, { view: view(5), serverNow: 0 });
    sock.fire(SERVER_EVENTS.state, { view: view(4), serverNow: 0 });
    expect(client.getSnapshot().view?.version).toBe(5);
    sock.fire(SERVER_EVENTS.state, { view: view(6), serverNow: 0 });
    expect(client.getSnapshot().view?.version).toBe(6);
  });

  test('a new game resets the version order', () => {
    const { client, sock } = hostClient();
    sock.fire(SERVER_EVENTS.state, { view: view(40), serverNow: 0 });
    sock.fire(SERVER_EVENTS.state, { view: view(1, 'g2'), serverNow: 0 });
    expect(client.getSnapshot().view).toMatchObject({ gameId: 'g2', version: 1 });
  });

  test('host commands carry expectedVersion and a stable actionId on retry', async () => {
    vi.useFakeTimers();
    const { client, sock } = hostClient();
    sock.fire(SERVER_EVENTS.state, { view: view(7), serverNow: 0 });
    let calls = 0;
    sock.reply = (event) =>
      event === CLIENT_EVENTS.command && ++calls === 3 ? { ok: true, version: 8 } : undefined;
    const pending = client.send({ type: 'round.intro' });
    await vi.advanceTimersByTimeAsync(5000);
    await vi.advanceTimersByTimeAsync(5000);
    expect(await pending).toEqual({ ok: true, version: 8 });
    const payloads = sock
      .sentOf(CLIENT_EVENTS.command)
      .map((a) => a[0] as { actionId: string; command: { expectedVersion: number } });
    expect(payloads).toHaveLength(3);
    expect(new Set(payloads.map((p) => p.actionId)).size).toBe(1);
    expect(payloads[0]?.command.expectedVersion).toBe(7);
  });

  test('gives up after two retries', async () => {
    vi.useFakeTimers();
    const { client, sock } = hostClient();
    const pending = client.send({ type: 'round.intro' });
    await vi.advanceTimersByTimeAsync(15_000);
    expect(await pending).toEqual({ ok: false, error: 'TIMEOUT' });
    expect(sock.sentOf(CLIENT_EVENTS.command)).toHaveLength(3);
  });

  test('player commands carry no expectedVersion', async () => {
    const sock = new FakeSocket();
    sock.reply = () => ({ ok: true, version: 3 });
    const client = new GameClient<V>({ kind: 'player', roomId: 'r1' }, () => sock, { syncSamples: 0 });
    sock.fire(SERVER_EVENTS.state, { view: view(2), serverNow: 0 });
    await client.send({ type: 'thinking.done' });
    const p = sock.sentOf(CLIENT_EVENTS.command)[0]?.[0] as { command: Record<string, unknown> };
    expect(p.command).toEqual({ type: 'thinking.done' });
  });

  test('room:kicked sets status kicked', () => {
    const { client, sock } = hostClient();
    sock.fire('connect');
    expect(client.getSnapshot().status).toBe('live');
    sock.fire(SERVER_EVENTS.kicked);
    sock.fire('disconnect', 'io server disconnect');
    expect(client.getSnapshot().status).toBe('kicked');
  });

  test('session:replaced sets status replaced', () => {
    const { client, sock } = hostClient();
    sock.fire('connect');
    sock.fire(SERVER_EVENTS.replaced);
    sock.fire('disconnect', 'io server disconnect');
    expect(client.getSnapshot().status).toBe('replaced');
  });

  test('transport loss means reconnecting, auth failure means denied', () => {
    const { client, sock } = hostClient();
    sock.fire('connect');
    sock.fire('disconnect', 'transport close');
    expect(client.getSnapshot().status).toBe('reconnecting');
    sock.active = false;
    sock.fire('connect_error', new Error('session'));
    expect(client.getSnapshot().status).toBe('denied');
  });

  test('a new game clears the event log of the previous one', () => {
    const { client, sock } = hostClient();
    sock.fire(SERVER_EVENTS.state, { view: { id: 'g1', version: 5 }, serverNow: 0 });
    sock.fire(SERVER_EVENTS.events, [{ type: 'old' }]);
    sock.fire(SERVER_EVENTS.state, { view: { id: 'g1', version: 6 }, serverNow: 0 });
    expect(client.getSnapshot().events).toEqual([{ type: 'old' }]);
    sock.fire(SERVER_EVENTS.state, { view: { id: 'g2', version: 1 }, serverNow: 0 });
    expect(client.getSnapshot().events).toEqual([]);
    sock.fire(SERVER_EVENTS.events, [{ type: 'new' }]);
    expect(client.getSnapshot().events).toEqual([{ type: 'new' }]);
  });

  test('events keep the last 50 and presence is tracked', () => {
    const { client, sock } = hostClient();
    for (let i = 0; i < 60; i++) sock.fire(SERVER_EVENTS.events, [{ type: 'x', n: i }]);
    sock.fire(SERVER_EVENTS.presence, { connected: ['p1'], hostConnected: true });
    const s = client.getSnapshot();
    expect(s.events).toHaveLength(50);
    expect(s.events.at(-1)).toMatchObject({ n: 59 });
    expect(s.presence).toEqual({ connected: ['p1'], hostConnected: true });
  });

  test('server offset from time sync median', async () => {
    expect(
      offsetFromSamples([
        { sentAt: 0, receivedAt: 100, serverNow: 1050 },
        { sentAt: 0, receivedAt: 20, serverNow: 1010 },
        { sentAt: 0, receivedAt: 40, serverNow: 1020 },
        { sentAt: 0, receivedAt: 10, serverNow: 9000 },
        { sentAt: 0, receivedAt: 30, serverNow: 1015 },
      ]),
    ).toBe(1000);
    let clock = 0;
    const sock = new FakeSocket();
    sock.reply = (event) => {
      if (event !== CLIENT_EVENTS.timeSync) return undefined;
      clock += 10;
      return { serverNow: clock + 2_000 };
    };
    const client = new GameClient<V>({ kind: 'spectator', token: 't' }, () => sock, {
      syncSamples: 5,
      now: () => clock,
    });
    sock.fire('connect');
    await vi.waitFor(() => {
      expect(sock.sentOf(CLIENT_EVENTS.timeSync)).toHaveLength(5);
    });
    await vi.waitFor(() => {
      expect(client.getSnapshot().serverOffsetMs).toBe(2_005);
    });
  });

  test('hook exposes the snapshot and closes on unmount', () => {
    const sock = new FakeSocket();
    const { result, unmount } = renderHook(() =>
      useGameSocket<V>({ kind: 'display', token: 'abc' }, { connect: () => sock, syncSamples: 0 }),
    );
    expect(result.current.status).toBe('connecting');
    act(() => {
      sock.fire(SERVER_EVENTS.state, { view: view(3), serverNow: 0 });
    });
    expect(result.current.view?.version).toBe(3);
    unmount();
    expect(sock.disconnected).toBe(true);
  });
});
