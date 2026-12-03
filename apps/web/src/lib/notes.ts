import { useCallback, useEffect, useRef, useState } from 'react';
import type { NotesAck } from '@listrix/shared';

export interface NoteItem {
  id: string;
  text: string;
  used: boolean;
}

export const NOTE_MAX_CHARS = 200;
export const NOTES_MAX = 200;
const SAVE_DEBOUNCE_MS = 600;

const norm = (s: string) => s.trim().toLocaleLowerCase();

/** Mehrzeiliges Einfügen: Zeilen/Tabs trennen, trimmen, Leere und Duplikate (auch zu bestehenden) verwerfen, kappen. */
export function parseLines(text: string, existing: NoteItem[]): string[] {
  const seen = new Set(existing.map((i) => norm(i.text)));
  const out: string[] = [];
  for (const raw of text.split(/[\r\n\t]+/u)) {
    const t = raw.trim().slice(0, NOTE_MAX_CHARS);
    if (!t || seen.has(norm(t))) continue;
    seen.add(norm(t));
    out.push(t);
  }
  return out;
}

/** Lokal ist Quelle der Wahrheit; der Server ersetzt nur eine leere Liste und liefert sonst nur `used`-Markierungen. */
export function mergeServerNotes(local: NoteItem[], server: NoteItem[]): NoteItem[] {
  if (local.length === 0) return server;
  const used = new Set(server.filter((i) => i.used).map((i) => i.id));
  return local.map((i) => (used.has(i.id) && !i.used ? { ...i, used: true } : i));
}

interface Stored {
  scope: string;
  items: NoteItem[];
}

const keyOf = (roomId: string) => `listrix.notes.${roomId}`;

function load(roomId: string, scope: string): NoteItem[] {
  try {
    const raw = sessionStorage.getItem(keyOf(roomId));
    const s = raw ? (JSON.parse(raw) as Stored) : null;
    return s && s.scope === scope && Array.isArray(s.items) ? s.items : [];
  } catch {
    return [];
  }
}

function store(roomId: string, scope: string, items: NoteItem[]): void {
  try {
    sessionStorage.setItem(keyOf(roomId), JSON.stringify({ scope, items } satisfies Stored));
  } catch {
    /* Speicher voll oder gesperrt: Server bleibt Sicherung */
  }
}

export interface NotesSource {
  notesIn: NoteItem[] | null;
  saveNotes: (items: NoteItem[]) => Promise<NotesAck>;
  /** Darf der Spieler gerade Einträge ändern (Server-Projektion `me.notesEditable`)? */
  editable: boolean;
  /** Spiel + Runde, z. B. `${gameId}:${roundNumber}` – neue Runde = neue Liste. */
  scope: string;
}

export function useNotes(roomId: string, src: NotesSource) {
  const { notesIn, saveNotes, editable, scope } = src;
  const [state, setState] = useState(() => ({
    scope,
    items: load(roomId, scope),
    lastIn: null as NoteItem[] | null,
  }));
  const [saving, setSaving] = useState(false);
  const [lock, setLock] = useState({ server: false, editable });
  const dirty = useRef(false);
  const saveRef = useRef(saveNotes);
  useEffect(() => {
    saveRef.current = saveNotes;
  }, [saveNotes]);

  // Abgeleiteter Zustand während des Renderns (statt Effekte): neue Runde, neuer Server-Stand, Sperre aufgehoben.
  if (state.scope !== scope) setState({ scope, items: load(roomId, scope), lastIn: null });
  else if (notesIn && notesIn !== state.lastIn)
    setState({ ...state, items: mergeServerNotes(state.items, notesIn), lastIn: notesIn });
  if (lock.editable !== editable) setLock({ server: editable ? false : lock.server, editable });
  const items = state.scope === scope ? state.items : [];
  const serverLocked = lock.server;

  useEffect(() => {
    store(roomId, state.scope, state.items);
  }, [roomId, state.scope, state.items]);

  const locked = !editable || serverLocked;

  useEffect(() => {
    if (!dirty.current) return;
    const timer = setTimeout(() => {
      dirty.current = false;
      setSaving(true);
      void saveRef.current(state.items).then((ack) => {
        setSaving(false);
        if (!ack.ok && ack.error === 'NOTES_LOCKED') setLock((l) => ({ ...l, server: true }));
      });
    }, SAVE_DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [state.items]);

  const change = useCallback(
    (fn: (items: NoteItem[]) => NoteItem[], allowWhenLocked = false) => {
      if (locked && !allowWhenLocked) return;
      setState((s) => {
        const next = fn(s.items);
        if (next === s.items) return s;
        dirty.current = true;
        return { ...s, items: next };
      });
    },
    [locked],
  );

  return {
    items,
    locked,
    saving,
    add: (text: string) => {
      change((cur) => {
        const [t] = parseLines(text.replace(/[\r\n\t]+/gu, ' '), cur);
        return t && cur.length < NOTES_MAX
          ? [...cur, { id: crypto.randomUUID(), text: t, used: false }]
          : cur;
      });
    },
    addMany: (text: string) => {
      change((cur) => {
        const lines = parseLines(text, cur).slice(0, NOTES_MAX - cur.length);
        return lines.length
          ? [...cur, ...lines.map((t) => ({ id: crypto.randomUUID(), text: t, used: false }))]
          : cur;
      });
    },
    update: (id: string, text: string) => {
      change((cur) => {
        const t = text.trim().slice(0, NOTE_MAX_CHARS);
        return t ? cur.map((i) => (i.id === id ? { ...i, text: t } : i)) : cur;
      });
    },
    toggleUsed: (id: string) => {
      change((cur) => cur.map((i) => (i.id === id ? { ...i, used: !i.used } : i)), true);
    },
    remove: (id: string) => {
      change((cur) => cur.filter((i) => i.id !== id));
    },
    reorder: (from: number, to: number) => {
      change((cur) => {
        if (from === to || from < 0 || to < 0 || from >= cur.length || to >= cur.length) return cur;
        const next = [...cur];
        const [m] = next.splice(from, 1);
        if (m) next.splice(to, 0, m);
        return next;
      });
    },
  };
}
