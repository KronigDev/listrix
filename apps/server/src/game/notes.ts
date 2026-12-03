import { notesEditable, type GameState } from '@listrix/game-engine';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import type { Db, Executor } from '../db/pool.ts';
import { privateNotes } from '../db/schema.ts';
import type { GameService } from './service.ts';

/**
 * Private Antwortlisten der Spieler. Nur der Eigentümer liest und schreibt sie;
 * Moderator, Zuschauer und Präsentation erhalten sie nie.
 */
export const NOTES_MAX = 200;
export const NoteItemSchema = z.strictObject({
  id: z.uuid(),
  text: z.string().trim().min(1).max(200),
  used: z.boolean(),
});
export type NoteItem = z.infer<typeof NoteItemSchema>;
const NotesSchema = z.array(NoteItemSchema).max(NOTES_MAX);

export type NotesResult =
  { ok: true; items: NoteItem[] } | { ok: false; error: 'NOTES_LOCKED' | 'INVALID_PAYLOAD' | 'NOT_FOUND' };

function sameContent(a: NoteItem[], b: NoteItem[]): boolean {
  return a.length === b.length && a.every((x, i) => x.id === b[i]?.id && x.text === b[i].text);
}

async function load(db: Executor, participantId: string, gameId: string): Promise<NoteItem[]> {
  const [row] = await db
    .select({ items: privateNotes.items })
    .from(privateNotes)
    .where(and(eq(privateNotes.participantId, participantId), eq(privateNotes.gameId, gameId)));
  const parsed = NotesSchema.safeParse(row?.items ?? []);
  return parsed.success ? parsed.data : [];
}

async function save(db: Executor, participantId: string, gameId: string, items: NoteItem[]): Promise<void> {
  await db
    .insert(privateNotes)
    .values({ participantId, gameId, items, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: [privateNotes.participantId, privateNotes.gameId],
      set: { items, updatedAt: new Date() },
    });
}

/** Markiert Notizen als benutzt, deren Antwort in diesem Schritt als richtig oder doppelt gewertet wurde. */
export async function markNotesUsed(
  tx: Executor,
  gameId: string,
  before: GameState,
  after: GameState,
): Promise<void> {
  const prev = new Map((before.round?.attempts ?? []).map((a) => [a.id, a.verdict]));
  for (const a of after.round?.attempts ?? []) {
    if (!a.noteItemId || (a.verdict !== 'correct' && a.verdict !== 'duplicate')) continue;
    if (prev.get(a.id) === a.verdict) continue;
    const items = await load(tx, a.playerId, gameId);
    if (!items.some((i) => i.id === a.noteItemId && !i.used)) continue;
    await save(
      tx,
      a.playerId,
      gameId,
      items.map((i) => (i.id === a.noteItemId ? { ...i, used: true } : i)),
    );
  }
}

/** Neue Runde = neue Frage: private Listen des Spiels werden beim Rundenstart geleert (in derselben Transaktion). */
export async function resetNotesOnNewRound(
  tx: Executor,
  gameId: string,
  before: GameState,
  after: GameState,
): Promise<void> {
  if (after.phase !== 'round_intro' || before.phase === 'round_intro') return;
  await tx.delete(privateNotes).where(eq(privateNotes.gameId, gameId));
}

export class NotesService {
  readonly #db: Db;
  readonly #games: GameService;

  constructor(deps: { db: Db; games: GameService }) {
    this.#db = deps.db;
    this.#games = deps.games;
  }

  async get(roomId: string, participantId: string): Promise<NoteItem[]> {
    const game = await this.#games.active(roomId);
    return game ? load(this.#db, participantId, game.id) : [];
  }

  /** Schreibt die Liste; bei gesperrten Listen ist nur das Umschalten von `used` erlaubt. */
  async update(roomId: string, participantId: string, raw: unknown): Promise<NotesResult> {
    const parsed = NotesSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, error: 'INVALID_PAYLOAD' };
    const items = parsed.data;
    return this.#games.queue.run(roomId, async () => {
      const game = await this.#games.active(roomId);
      if (!game || !game.state.players.some((p) => p.id === participantId && !p.removed)) {
        return { ok: false, error: 'NOT_FOUND' } as const;
      }
      const phase = game.state.phase;
      const editable = notesEditable(game.state);
      if (!editable) {
        if (phase === 'lobby' || phase === 'finished' || phase === 'aborted')
          return { ok: false, error: 'NOTES_LOCKED' } as const;
        const current = await load(this.#db, participantId, game.id);
        if (!sameContent(current, items)) return { ok: false, error: 'NOTES_LOCKED' } as const;
      }
      await save(this.#db, participantId, game.id, items);
      return { ok: true, items } as const;
    });
  }
}
