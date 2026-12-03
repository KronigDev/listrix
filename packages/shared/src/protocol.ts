import { z } from 'zod';

/**
 * Echtzeitprotokoll zwischen Browser und Server (Socket.IO, Pfad `/socket.io`).
 * Der Server bestimmt den Akteur ausschließlich aus der Verbindung, nie aus dem Payload.
 */
export const SOCKET_PATH = '/socket.io';

export const ConnectionKindSchema = z.enum(['host', 'player', 'spectator', 'display']);
export type ConnectionKind = z.infer<typeof ConnectionKindSchema>;

export const HandshakeAuthSchema = z.strictObject({
  kind: ConnectionKindSchema,
  roomId: z.uuid().optional(),
  token: z.string().max(100).optional(),
});
export type HandshakeAuth = z.infer<typeof HandshakeAuthSchema>;

/** Kommandos, die Spieler selbst senden dürfen. */
export const PLAYER_COMMANDS = ['player.ready', 'thinking.done', 'answer.submit', 'answer.pass'] as const;

export const GameCommandPayloadSchema = z.strictObject({
  actionId: z.uuid(),
  /** Wird serverseitig mit dem Engine-Schema geprüft. */
  command: z.looseObject({ type: z.string().max(40) }),
});
export type GameCommandPayload = z.infer<typeof GameCommandPayloadSchema>;

export const NotesUpdatePayloadSchema = z.strictObject({
  items: z.array(z.unknown()).max(200),
});

export type CommandAck = { ok: true; version: number } | { ok: false; error: string; message?: string };
export type NotesAck = { ok: true } | { ok: false; error: string };
export interface TimeSyncAck {
  serverNow: number;
}

export interface PresencePayload {
  connected: string[];
  hostConnected: boolean;
}

/** Ereignisnamen Server → Client. */
export const SERVER_EVENTS = {
  state: 'game:state',
  events: 'game:events',
  notes: 'notes:state',
  presence: 'room:presence',
  closed: 'room:closed',
  replaced: 'session:replaced',
  kicked: 'room:kicked',
} as const;

/** Ereignisnamen Client → Server. */
export const CLIENT_EVENTS = {
  command: 'game:command',
  notes: 'notes:update',
  timeSync: 'time:sync',
} as const;

export const SOCKET_LIMITS = {
  maxPayloadBytes: 64 * 1024,
  commandsPer5s: 20,
  notesPerSecond: 10,
  disconnectGraceMs: 15_000,
} as const;
