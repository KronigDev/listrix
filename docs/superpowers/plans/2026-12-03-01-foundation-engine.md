# Plan 1 – Fundament und Game Engine

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ein pnpm-Monorepo mit vollständig getesteter, IO-freier Listrix-Game-Engine und gemeinsamen Schemas/Antworterkennung.

**Architecture:** `@listrix/shared` enthält Zod-Schemas (Konfiguration, Fragen) und die Antworterkennung. `@listrix/game-engine` ist eine reine Reducer-Funktion `apply(state, cmd, ctx)` mit expliziter Übergangstabelle, Modus-Strategien, Timer-Intents, Snapshot-Undo und rollenbasierten Projektionen. Keine Datenbank, kein Netzwerk.

**Tech Stack:** Node ≥24.11 (Container 26), pnpm 12.26.0, TypeScript 6.0.3 strict, Zod 4.6.7, Vitest 5.1.2, ESLint 10.16.0 + typescript-eslint 8.74.0, Prettier 3.10.2.

**Spec:** `docs/superpowers/specs/2026-12-03-listrix-design.md` (§2, §4), Auftrag `docs/auftrag.md` §13–§16, §21, §32.

## Global Constraints

- Paketnamen `@listrix/<name>`, technischer Name `listrix`, Lizenzfeld `MIT`, `"type": "module"`.
- TypeScript `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes: false`, `verbatimModuleSyntax`.
- Engine: keine Imports aus `node:*`, kein `Date.now()`, kein `Math.random()` – Zeit und Zufall nur über `ctx`.
- Standardwerte: Überlegungszeit 60 s (10–600 s oder unbegrenzt), Antwortzeit 30 s (5–300 s oder unbegrenzt), 1 Punkt je richtiger Antwort, 0 Strafpunkte, 2–12 Spieler.
- Unscharfe Treffer werden nie automatisch akzeptiert.
- Unaufgedeckte Antworttexte und Aliasse erscheinen ausschließlich in der Host-Projektion.
- Keine erfundenen Testergebnisse; deaktivierte Tests sind verboten.

## Review Focus

- Moderator klickt „Richtig“ doppelt / zwei Tabs gleichzeitig → zweites Kommando muss an `expectedVersion` scheitern, nie doppelte Punkte (Task 6: Test `rejects stale judge`).
- Aktiver Spieler wird entfernt oder setzt aus, während er dran ist → Zug geht korrekt an den nächsten, Rundenende-Prüfung bleibt korrekt (Task 6: Test `removing active player advances turn`).
- Alle Spieler setzen aus / nur ein Spieler übrig → keine Endlosschleife bei `nextPlayer`, Runde endet (Task 6: Test `round ends when no eligible player remains`).
- Undo direkt nach automatischem Rundenende (letzte Antwort gefunden) → Zustand inkl. Phase `answering` und Punkte zurück (Task 8: Test `undo reverts auto round end`).
- Timer-Ablauf trifft nach Pause/Verlängerung ein (veraltete Deadline) → wird ignoriert (Task 5: Test `stale timer.expire is ignored`).

---

## Dateistruktur

```
package.json · pnpm-workspace.yaml · tsconfig.base.json · tsconfig.json · eslint.config.js · .prettierrc.json
.editorconfig · .gitignore · .gitattributes · .npmrc · vitest.workspace (über vitest.config.ts projects)
packages/shared/
  package.json · tsconfig.json · src/index.ts
  src/matching.ts            normalize, similarity, matchAnswer
  src/schemas/game-config.ts GameConfigSchema, DEFAULT_GAME_CONFIG
  src/schemas/question.ts    QuestionSchema, QuestionSetFileSchema
  src/errors.ts              ErrorCode-Union
  test/matching.test.ts · test/schemas.test.ts
packages/game-engine/
  package.json · tsconfig.json · src/index.ts
  src/types.ts        GameState, Command, Actor, DomainEvent, ScoreDelta, TimerIntent, ApplyResult
  src/create.ts       createGame
  src/apply.ts        apply (Dispatcher, Versions-/Rechteprüfung, Undo-Snapshot)
  src/transitions.ts  TRANSITIONS-Tabelle (Kommando → erlaubte Phasen, Rolle, reversibel)
  src/handlers/*.ts   lobby.ts, round.ts, timer.ts, turn.ts, judge.ts, resolution.ts, control.ts
  src/modes.ts        ModeStrategy für classic | round_robin | ranking
  src/order.ts        computeTurnOrder, nextEligiblePlayer
  src/projection.ts   projectHost, projectPlayer, projectPublic
  src/results.ts      computeResults
  test/*.test.ts      ein Testfile pro Handler + projection, results, fuzz
docs/game-state-machine.md
```

---

### Task 1: Monorepo und Tooling

**Files:** Wurzeldateien wie oben; `packages/shared` und `packages/game-engine` mit `package.json`, `tsconfig.json`, `src/index.ts`, je ein Smoke-Test.

**Interfaces:**

- Produces: Skripte `pnpm typecheck` (tsc -b), `pnpm lint`, `pnpm format:check`, `pnpm test` (vitest run, alle Projekte). Pakete exportieren Quellcode direkt (`"exports": {".": "./src/index.ts"}`) – Build erfolgt in Plan 2/4 über den Server-Bundler.

- [ ] **Step 1:** Wurzel-`package.json` (`"packageManager": "pnpm@12.26.0"`, `"engines": {"node": ">=24.11"}`, exakte devDependency-Versionen aus der Spec), `pnpm-workspace.yaml` (`apps/*`, `packages/*`), `.npmrc` (`save-exact=true`), `tsconfig.base.json` (Constraints oben, `target ES2024`, `module/moduleResolution NodeNext` bzw. `Bundler` für web später), `eslint.config.js` (typescript-eslint `strictTypeChecked`, `projectService`), `.prettierrc.json` (`printWidth 110`, `singleQuote`), `.gitignore`, `.gitattributes` (`* text=auto eol=lf`), `.editorconfig`.
- [ ] **Step 2:** Smoke-Tests `packages/*/test/smoke.test.ts` (`expect(VERSION).toBe('0.1.0')`), `pnpm install`.
- [ ] **Step 3:** Run `pnpm typecheck && pnpm lint && pnpm test` → alles grün, 2 Tests bestanden.
- [ ] **Step 4:** Commit `chore: scaffold pnpm monorepo with strict tooling`.

### Task 2: Antworterkennung (`@listrix/shared/matching`)

**Interfaces:**

- Produces:
  - `normalize(input: string): string` – NFKC, `toLocaleLowerCase('de')`, Satzzeichen/Bindestriche → Leerzeichen, Whitespace zusammenfassen, trimmen.
  - `fold(input: string): string` – `normalize` + ä→ae, ö→oe, ü→ue, ß→ss, sonstige Diakritika entfernen (NFD + `\p{M}` entfernen), Leerzeichen entfernen.
  - `similarity(a: string, b: string): number` – 1 − DamerauLevenshtein(fold a, fold b) / max(len) ∈ [0,1].
  - `matchAnswer(text: string, candidates: MatchCandidate[], opts: { fuzzyThreshold: number; maxSuggestions?: number }): MatchResult`
  - `type MatchCandidate = { answerId: string; text: string; aliases: string[]; revealed: boolean }`
  - `type MatchResult = { exact: { answerId: string; revealed: boolean } | null; suggestions: { answerId: string; score: number; revealed: boolean }[] }` – `exact` wenn `normalize` oder `fold` von Text gleich Antwort/Alias; Vorschläge absteigend nach Score, ≥ Schwelle, ohne `exact`, max. 3.

- [ ] **Step 1: Failing tests** `packages/shared/test/matching.test.ts`:
  - `normalize('  Baden-Württemberg ')` → `'baden württemberg'`
  - `fold('Baden-Württemberg')` → `'badenwuerttemberg'`; `fold('Thüringen') === fold('Thueringen')`; `fold('Straße') === fold('strasse')`
  - exakter Alias: Kandidat `{answerId:'by', text:'Bayern', aliases:['Freistaat Bayern'], revealed:false}`, Eingabe `'freistaat  bayern'` → `exact.answerId === 'by'`
  - Tippfehler `'Bayren'` → kein `exact`, Vorschlag `by` mit score ≥ 0.8 bei Schwelle 0.75
  - `'Bremen'` vs `'Berlin'` bei Schwelle 0.8 → keine Vorschläge (zu großzügig wäre Fehler)
  - Duplikat: aufgedeckter Kandidat → `exact.revealed === true`
  - leerer Text → `{ exact: null, suggestions: [] }`
- [ ] **Step 2:** `pnpm vitest run packages/shared/test/matching.test.ts` → FAIL (Modul fehlt).
- [ ] **Step 3:** Implementieren in `packages/shared/src/matching.ts`.
- [ ] **Step 4:** Tests → PASS.
- [ ] **Step 5:** Commit `feat(shared): answer normalization and matching`.

### Task 3: Schemas für Konfiguration und Fragen

**Interfaces:**

- Produces (`@listrix/shared`):
  - `GameConfigSchema` (Zod, `.strict()`), `type GameConfig = z.infer<…>`, `DEFAULT_GAME_CONFIG: GameConfig`. Felder und Standards:
    `mode: 'classic'|'round_robin'|'ranking'='classic'`, `rounds: int 1–50 = 5`, `thinkingSeconds: int 10–600 | null = 60`,
    `answerSeconds: int 5–300 | null = 30`, `pointsPerAnswer: int 1–100 = 1`, `wrongPenalty: int 0–100 = 0`,
    `maxWrongPerTurn: int 1–5 = 1`, `duplicateBehavior: 'next'|'retry' = 'next'`, `timeoutBehavior: 'auto'|'manual' = 'auto'`,
    `turnOrder: 'manual'|'random'|'join'|'rotate'|'score' = 'rotate'`, `autoEndThinking: boolean = false`,
    `lockNotesAfterThinking: boolean = true`, `showAnswerCount: boolean = true`, `maxAttemptsPerRound: int 1–500 | null = null`,
    `rankScoring: 'flat'|'ascending'|'descending' = 'flat'`, `tieBreak: 'shared'|'tiebreak_round' = 'shared'`,
    `minPlayers: int 1–64 = 2`, `maxPlayers: int 1–64 = 12` (refine `min ≤ max`), `allowLateJoin: boolean = true`,
    `disconnectBehavior: 'wait'|'skip' = 'wait'`, `showWrongAnswersPublicly: boolean = true`, `fuzzyThreshold: number 0.5–1 = 0.8`.
  - `AnswerSchema = { id: string(1–64), text: string(1–200), aliases: string(1–200)[] ≤ 30, points: int 1–100 | null, rank: int 1–500 | null }`
  - `QuestionSchema = { id, prompt: 1–500, category: 1–80, description: ≤1000 | null, hints: string(≤300)[] ≤5, source: ≤500 | null, asOf: ISO-Datum | null, thinkingSeconds/answerSeconds wie Config | undefined (= Raumstandard), ordered: boolean, answers: Answer[] 1–200, mediaRef: ≤500 | null }` mit Refine: keine zwei Antworten/Aliasse, deren `normalize` kollidiert (Fehlerpfad nennt beide Antworten); `ordered` ⇒ alle `rank` gesetzt und eindeutig.
  - `QuestionSetFileSchema = { format: 'listrix.question-set', version: 1, title, description, category, difficulty: 'easy'|'medium'|'hard', tags: string[] ≤ 20, language: 'de'|'en', questions: Question[] 1–500 }`
  - `type ErrorCode` in `errors.ts`: `'INVALID_TRANSITION'|'FORBIDDEN'|'STALE_VERSION'|'NOT_YOUR_TURN'|'INVALID_PAYLOAD'|'NOT_FOUND'|'ALREADY_REVEALED'|'NOTHING_TO_UNDO'|'NOT_ENOUGH_PLAYERS'|'ROOM_FULL'|'LATE_JOIN_DISABLED'`.

- [ ] **Step 1: Failing tests** `schemas.test.ts`: `GameConfigSchema.parse({})` ergibt `DEFAULT_GAME_CONFIG`; `thinkingSeconds: 5` → Fehler; `minPlayers: 5, maxPlayers: 3` → Fehler; unbekanntes Feld → Fehler; Frage mit Antworten `'Bayern'` und Alias `'bayern'` einer anderen Antwort → Fehler mit beiden IDs im Text; `ordered: true` mit fehlendem `rank` → Fehler; `__proto__`-Schlüssel im Payload landet nicht im Ergebnis-Prototyp (`Object.getPrototypeOf(result) === Object.prototype` und kein `polluted`-Feld).
- [ ] **Step 2:** → FAIL. **Step 3:** implementieren. **Step 4:** → PASS.
- [ ] **Step 5:** Commit `feat(shared): config and question schemas`.

### Task 4: Engine-Typen, `createGame`, Lobby-Kommandos

**Interfaces:**

- Consumes: `GameConfig`, `Question` aus `@listrix/shared`.
- Produces (`src/types.ts`):
  ```ts
  type Phase =
    | 'lobby'
    | 'round_prep'
    | 'round_intro'
    | 'thinking'
    | 'thinking_done'
    | 'player_select'
    | 'answering'
    | 'answer_submitted'
    | 'answer_review'
    | 'round_resolution'
    | 'standings'
    | 'finished'
    | 'paused'
    | 'aborted';
  type Actor = { role: 'host' } | { role: 'player'; playerId: string } | { role: 'system' };
  interface PlayerState {
    id: string;
    name: string;
    avatarSeed: string;
    joinOrder: number;
    ready: boolean;
    thinkingDone: boolean;
    sittingOut: boolean;
    removed: boolean;
    score: number;
    stats: { correct: number; wrong: number; duplicates: number; passes: number; timeouts: number };
  }
  interface TimerState {
    kind: 'thinking' | 'answer';
    durationMs: number | null;
    deadlineAt: number | null;
    remainingMs: number | null;
    running: boolean;
    expired: boolean;
  }
  interface Attempt {
    id: string;
    playerId: string;
    text: string;
    source: 'player' | 'host';
    noteItemId: string | null;
    verdict: 'pending' | 'correct' | 'wrong' | 'duplicate' | 'pass' | 'timeout';
    answerId: string | null;
    points: number;
    at: number;
  }
  interface Reveal {
    answerId: string;
    byPlayerId: string | null;
    points: number;
    at: number;
  }
  interface RoundState {
    index: number;
    questionIndex: number;
    tiebreak: boolean;
    order: string[];
    activePlayerId: string | null;
    failedSinceCorrect: string[];
    wrongThisTurn: number;
    attempts: Attempt[];
    reveals: Reveal[];
    assignedAnswerId: string | null;
    endReason: 'all_found' | 'all_failed' | 'attempt_limit' | 'host' | null;
  }
  interface GameState {
    id: string;
    version: number;
    config: GameConfig;
    questions: Question[];
    players: PlayerState[];
    phase: Phase;
    round: RoundState | null;
    roundsPlayed: number;
    timer: TimerState | null;
    paused: { resumePhase: Phase } | null;
    roundScores: { roundIndex: number; scores: Record<string, number> }[];
    undoStack: UndoEntry[];
    tiebreakPlayerIds: string[] | null;
    createdAt: number;
  }
  interface UndoEntry {
    command: Command['type'];
    state: Omit<GameState, 'undoStack'>;
  }
  type ScoreDelta = {
    playerId: string;
    delta: number;
    reason: 'correct' | 'penalty' | 'adjust' | 'undo' | 'round_repeat';
    roundIndex: number | null;
    attemptId: string | null;
  };
  type TimerIntent =
    { kind: 'none' } | { kind: 'clear' } | { kind: 'set'; deadlineAt: number; version: number };
  type DomainEvent = { type: string; at: number; data: Record<string, unknown> };
  type ApplyResult =
    | { ok: true; state: GameState; events: DomainEvent[]; scoreDeltas: ScoreDelta[]; timer: TimerIntent }
    | { ok: false; error: ErrorCode; message?: string };
  interface Ctx {
    now: number;
    actor: Actor;
    random: () => number;
    newId: () => string;
  }
  ```
  `Command` = diskriminierte Union mit optionalem `expectedVersion?: number` auf jedem Kommando:
  `player.add {playerId,name,avatarSeed}` (system) · `player.remove {playerId}` · `player.rename {playerId,name}` · `player.reorder {order: string[]}` · `player.sitOut {playerId, sittingOut}` · `player.ready {ready}` (player) · `game.start` · `round.intro` · `round.skip` · `thinking.start` · `thinking.done {done}` (player) · `thinking.end` · `timer.pause` · `timer.resume` · `timer.adjust {deltaMs}` · `timer.reset` · `timer.expire {expectedVersion}` (system) · `turns.open` · `turn.start {playerId}` · `turn.switch {playerId}` · `turn.skip` · `answer.submit {text, noteItemId|null}` (player) · `answer.record {text}` · `answer.assign {answerId|null}` · `answer.judge {verdict:'correct'|'wrong'|'duplicate', answerId|null}` · `answer.pass` (aktiver player oder host) · `round.end` · `reveal.one {answerId}` · `reveal.all` · `standings.show` · `round.next` · `round.repeat` · `score.adjust {playerId, delta, reason}` · `game.pause` · `game.resume` · `game.end` · `game.abort` · `undo`.
  Alle nicht anders markierten Kommandos: Rolle `host`.
- Produces: `createGame(input: { id: string; config: GameConfig; questions: Question[]; now: number }): GameState` (Phase `lobby`, version 0); `apply(state, cmd, ctx): ApplyResult` in `apply.ts`; `TRANSITIONS: Record<Command['type'], { phases: Phase[] | '*'; roles: Actor['role'][]; reversible: boolean }>`.
- Ablauf von `apply`: (1) Eintrag in `TRANSITIONS` prüfen → `FORBIDDEN` / `INVALID_TRANSITION`; (2) `expectedVersion` gesetzt und ≠ `state.version` → `STALE_VERSION`; (3) Handler; (4) bei Erfolg `version + 1`, reversible Kommandos legen vorherigen State auf `undoStack` (max. 50); Rückgabe ohne Mutation des Eingangs (`structuredClone` am Anfang).
- Lobby-Regeln: `player.add` in `lobby` immer (bis `maxPlayers` → `ROOM_FULL`), in anderen Phasen nur mit `allowLateJoin` (sonst `LATE_JOIN_DISABLED`), späte Spieler hängen an die Basisreihenfolge an. `game.start` braucht ≥ `minPlayers` nicht-entfernte Spieler (`NOT_ENOUGH_PLAYERS`) und geht nach `round_prep`, Runde 0. `player.reorder` muss eine Permutation der aktiven IDs sein (`INVALID_PAYLOAD`). Ein Spieler kann nur sich selbst `ready` setzen.

- [ ] **Step 1: Failing tests** `test/lobby.test.ts` (Helfer `test/helpers.ts`: `fixedCtx(role, now=1_000_000)`, Fragen-Fixture `BUNDESLAENDER` (16 Antworten, ungeordnet) und `TOP5_LAENDER` (geordnet, Ränge 1–5), `gameWithPlayers(n)`): add 3 Spieler → Reihenfolge nach joinOrder; 13. Spieler bei max 12 → `ROOM_FULL`; Spieler setzt `ready` für sich → true; Spieler ruft `game.start` → `FORBIDDEN`; `game.start` mit 1 Spieler → `NOT_ENOUGH_PLAYERS`; mit 2 → Phase `round_prep`, version 1 höher; `thinking.start` in `lobby` → `INVALID_TRANSITION`; `expectedVersion: 99` → `STALE_VERSION`; Eingangsstate bleibt unverändert (deep equal zu Kopie).
- [ ] **Step 2:** → FAIL. **Step 3:** `types.ts`, `transitions.ts`, `create.ts`, `apply.ts`, `handlers/lobby.ts`. **Step 4:** → PASS.
- [ ] **Step 5:** Commit `feat(engine): core types, transition table, lobby commands`.

### Task 5: Rundenstart, Überlegungsphase, Timer

**Interfaces:**

- Produces: Handler `round.intro` (round_prep → round_intro), `round.skip` (round_prep|round_intro → nächste Frage `round_prep`, oder `finished`, wenn keine weitere Runde; zählt nicht als gespielt), `thinking.start` (round_intro → thinking, Timer `thinking` mit `durationMs = (question.thinkingSeconds ?? config.thinkingSeconds) * 1000` oder unbegrenzt), `thinking.done` (player, thinking), `thinking.end` (thinking → thinking_done, Timer `clear`), `timer.pause|resume|adjust|reset`, `timer.expire`.
- Helfer `notesEditable(state: GameState): boolean` – true in `round_intro` und `thinking` sowie (wenn `!lockNotesAfterThinking`) in allen Rundenphasen bis `round_resolution`; exportiert für den Server.
- Timer-Regeln: `adjust` verschiebt `deadlineAt` bzw. `remainingMs`, Untergrenze 0 → bei 0 sofort wie `expire`; `reset` setzt auf `durationMs` und läuft; unbegrenzter Timer: pause/adjust/reset → `INVALID_TRANSITION`. Jede Timeränderung liefert `TimerIntent.set` mit neuer `version`. `timer.expire` mit `expectedVersion ≠ version` → `STALE_VERSION` (Server verwirft still). Ablauf in `thinking`: Phase `thinking_done`. `autoEndThinking` und alle nicht aussetzenden Spieler `thinkingDone` → automatisch `thinking_done`.

- [ ] **Step 1: Failing tests** `test/round-timer.test.ts`: `thinking.start` bei now=1_000_000 → `deadlineAt 1_060_000`, Intent `set`; Frage mit `thinkingSeconds: 20` überschreibt; `thinkingSeconds: null` → unbegrenzt, Intent `clear`; pause bei now+15 000 → `remainingMs 45_000`, `running false`; resume bei now+100 000 → `deadlineAt now+100_000+45_000`; adjust +30 000 → deadline +30 000; adjust −999 999 → Phase `thinking_done`; **`stale timer.expire is ignored`**: start (v=n), adjust (v=n+1), expire mit expectedVersion n → `STALE_VERSION`; autoEndThinking: 2 Spieler `done` → `thinking_done`; ohne autoEnd → bleibt `thinking`; `notesEditable` true in thinking, false in thinking_done bei Lock, true bei `lockNotesAfterThinking:false`; `round.skip` auf letzter Frage → `finished`.
- [ ] **Step 2–4:** FAIL → implementieren (`handlers/round.ts`, `handlers/timer.ts`) → PASS.
- [ ] **Step 5:** Commit `feat(engine): round intro, thinking phase and server-side timers`.

### Task 6: Züge, Antworten, Bewertung, Spielmodi, Rundenende

**Interfaces:**

- Produces:
  - `order.ts`: `computeTurnOrder(state: GameState, ctx: Ctx): string[]` (manual/join: Basisreihenfolge `players` nach Array-Reihenfolge bzw. joinOrder; random: Fisher-Yates mit `ctx.random`; rotate: Basis um `round.index` rotiert; score: aufsteigend nach `score`, Gleichstand nach Basis) – nur Spieler `!removed && !sittingOut`, im Stechen nur `tiebreakPlayerIds`. `nextEligiblePlayer(state: GameState, fromId: string|null): string|null` zyklisch, überspringt entfernte/aussetzende, `null` wenn keiner.
  - `modes.ts`: `interface ModeStrategy { pointsFor(q: Question, answerId: string, cfg: GameConfig): number; staysActiveAfterCorrect: boolean }`; classic: `answer.points ?? cfg.pointsPerAnswer`, bleibt aktiv; round_robin: gleiche Punkte, wechselt; ranking: bei `q.ordered` und `rankScoring` ascending → `rank`, descending → `answers.length − rank + 1`, flat/ungeordnet → `points ?? pointsPerAnswer`; Wechsel nach jeder Antwort. `getMode(mode): ModeStrategy`.
  - Handler: `turns.open` (thinking_done → player_select, setzt `round.order`, Vorschlag `activePlayerId = order[0]`); `turn.start {playerId}` (player_select → answering, Antwort-Timer); `turn.switch`/`turn.skip` (answering|answer_submitted|answer_review; skip markiert keinen Fehlversuch); `answer.submit` (nur aktiver Spieler in `answering`, Text 1–200 nach Trim, sonst `INVALID_PAYLOAD`/`NOT_YOUR_TURN`; → `answer_submitted`, Timer pausiert/`clear`, Versuch `pending`); `answer.record` (host, answering → answer_review, Versuch source `host`); `answer.assign` (answer_submitted|answer_review → answer_review); `answer.judge`; `answer.pass` (aktiver Spieler oder host in answering).
  - Bewertung `answer.judge`:
    - `correct` braucht `answerId` (Fallback `assignedAnswerId`), bereits aufgedeckt → `ALREADY_REVEALED`. Reveal mit Finder, Punkte via Mode, ScoreDelta `correct`, `failedSinceCorrect = []`, `wrongThisTurn = 0`; bleibt aktiv (classic) mit neuem Timer oder nächster Spieler.
    - `wrong`: Strafpunkte als ScoreDelta `penalty` (−wrongPenalty, wenn > 0), `wrongThisTurn+1`; < `maxWrongPerTurn` → gleicher Spieler, neuer Timer; sonst Spieler in `failedSinceCorrect`, nächster Spieler.
    - `duplicate`: keine Punkte, Verdict `duplicate`; `duplicateBehavior next` → wie Fehlversuch ohne Strafe; `retry` → gleicher Spieler.
    - Nach jeder Bewertung Rundenende-Prüfung: alle aufgedeckt → `all_found`; jeder berechtigte Spieler in `failedSinceCorrect` → `all_failed`; Versuche ≥ `maxAttemptsPerRound` → `attempt_limit`; kein berechtigter Spieler → `all_failed`. Rundenende → Phase `round_resolution`, Timer `clear`.
  - `timer.expire` in `answering`: Versuch `timeout`; `timeoutBehavior auto` → wie Passen; `manual` → `timer.expired = true`, Phase bleibt.
  - `player.remove`/`player.sitOut` des aktiven Spielers in answering → nächster Spieler bzw. Rundenende-Prüfung.

- [ ] **Step 1: Failing tests** `test/turns.test.ts`, `test/judge.test.ts`, `test/modes.test.ts` (Fixture: 3 Spieler A,B,C, Bundesländer, `turnOrder:'join'`):
  - classic: A nennt Bayern → correct → A +1, A bleibt aktiv, Antwort-Timer neu; dann wrong → B aktiv; A war erfolgreich vor dem Fehler, `failedSinceCorrect = ['A']`.
  - round_robin: A correct → B aktiv.
  - ranking descending mit `TOP5_LAENDER`: Rang 1 gefunden → 5 Punkte; ascending → 1 Punkt; ungeordnete Frage im Ranking-Modus → `pointsPerAnswer`.
  - Ranking `answer.points` gesetzt (z. B. 7) hat Vorrang vor rankScoring? → **nein**: bei `rankScoring ≠ flat` und `q.ordered` gilt Rang; `points` gilt bei flat (Test beides).
  - `wrongPenalty 2` → ScoreDelta −2; `maxWrongPerTurn 2` → erster Fehler, A bleibt.
  - duplicate (Bayern erneut) → keine Punkte, `next` → Wechsel; `retry` → bleibt.
  - correct auf aufgedeckte Antwort → `ALREADY_REVEALED`.
  - B (nicht aktiv) `answer.submit` → `NOT_YOUR_TURN`; submit leerer Text → `INVALID_PAYLOAD`; 201 Zeichen → `INVALID_PAYLOAD`.
  - **`rejects stale judge`**: zwei `answer.judge correct` mit gleicher `expectedVersion` → zweites `STALE_VERSION`, Score A = 1.
  - A, B, C scheitern nacheinander → `round_resolution`, `endReason 'all_failed'`.
  - alle 16 Länder gefunden → `endReason 'all_found'`.
  - `maxAttemptsPerRound 2` → nach 2 bewerteten Versuchen Ende `attempt_limit`.
  - **`removing active player advances turn`**: A aktiv, `player.remove A` → B aktiv, A nicht mehr in Rundenreihenfolge berücksichtigt.
  - **`round ends when no eligible player remains`**: B und C setzen aus, A scheitert → `round_resolution`.
  - timeout auto → nächster Spieler, Versuch `timeout`; manual → `timer.expired === true`, A weiter aktiv.
  - `computeTurnOrder` rotate Runde 1 bei [A,B,C] → [B,C,A]; score [A:3,B:1,C:1] → [B,C,A]; random mit Seed-`random` deterministisch.
- [ ] **Step 2–4:** FAIL → implementieren (`order.ts`, `modes.ts`, `handlers/turn.ts`, `handlers/judge.ts`) → PASS.
- [ ] **Step 5:** Commit `feat(engine): turns, judging, three game modes, round end rules`.

### Task 7: Auflösung, Zwischenstand, Folgerunden, Spielende, Stechen

**Interfaces:**

- Produces: `round.end` (thinking … answer_review → round_resolution, `endReason 'host'`); `reveal.one`/`reveal.all` (round_resolution; Reveals mit `byPlayerId null`, 0 Punkte; bereits aufgedeckt → `ALREADY_REVEALED`); `standings.show` (round_resolution → standings, schreibt `roundScores` der Runde); `round.next` (standings → round_prep der nächsten Frage oder `finished`, wenn `roundsPlayed === min(config.rounds, questions.length)`; bei `tieBreak 'tiebreak_round'`, Gleichstand an Platz 1 und unbenutzter Reservefrage → Stechrunde mit `tiebreak: true` und `tiebreakPlayerIds`; ohne Reserve → `finished` mit geteiltem Sieg); `round.repeat` (round_resolution|standings → round_prep gleicher Frage, kompensierende ScoreDeltas `round_repeat` für alle Punkte dieser Runde, Spielerstatistiken der Runde zurückgesetzt); `game.end` (beliebige Nicht-Endphase → finished); `game.abort` (→ aborted). `undoStack` wird bei `round.next`, `game.end`, `game.abort` geleert.
- `results.ts`: `computeResults(state: GameState): { ranking: { playerId: string; name: string; score: number; place: number; correct: number; wrong: number; successRate: number; perRound: number[] }[]; winners: string[] }` – Platz nach Score absteigend, Gleichstand = gleicher Platz (Standard-Wettkampf-Rangfolge 1,1,3), `successRate = correct / (correct + wrong + duplicates)` oder 0, entfernte Spieler ausgeschlossen.

- [ ] **Step 1: Failing tests** `test/resolution.test.ts`, `test/results.test.ts`: reveal.one → Reveal ohne Finder, 0 Punkte, Scores unverändert; reveal.all deckt alle restlichen 15 auf; `rounds: 2` → nach 2. `round.next` `finished`; skip zählt nicht (3 Fragen, rounds 2, erste übersprungen → zwei gespielte Runden nötig); `round.repeat` nach A +2 → ScoreDelta −2, A.score 0, Phase round_prep gleiche `questionIndex`; Stechen: A=B=3, C=1, Reservefrage vorhanden → Stechrunde nur A,B; ohne Reserve → `finished`, `winners` = [A,B]; Ranking 1,1,3; successRate A (2 correct, 1 wrong) = 2/3.
- [ ] **Step 2–4:** FAIL → implementieren (`handlers/resolution.ts`, `results.ts`) → PASS.
- [ ] **Step 5:** Commit `feat(engine): resolution, standings, tiebreak and results`.

### Task 8: Pause, Punktekorrektur, Undo

**Interfaces:**

- Produces: `game.pause` (alle Phasen außer lobby/finished/aborted/paused; Timer läuft → pausiert, `paused.resumePhase`); `game.resume` (paused → resumePhase, Timer läuft weiter mit Restzeit, Intent `set`); während `paused` sind nur `game.resume`, `game.end`, `game.abort`, `score.adjust`, `player.*` (außer ready) und `timer.adjust` erlaubt – in `TRANSITIONS` kodiert. `score.adjust {playerId, delta: int −1000…1000 ≠ 0, reason ≤200}` → ScoreDelta `adjust`. `undo`: nimmt obersten Eintrag, stellt State wieder her (Version = aktuelle + 1, nicht die alte!), liefert ScoreDeltas `undo` = Differenz der Scores je Spieler, Timer-Intent passend zur wiederhergestellten Phase (laufender Timer → neu berechnete `deadlineAt = now + verbleibende Zeit zum Snapshot-Zeitpunkt`), leerer Stapel → `NOTHING_TO_UNDO`. Reversibel: `turn.*`, `answer.*` (außer submit), `round.end`, `reveal.*`, `thinking.end`, `turns.open`, `score.adjust`, `player.sitOut`, `standings.show`.
- `computeResumeRemaining`: Snapshot speichert `timer.remainingMs` zum Zeitpunkt des Kommandos (bei laufendem Timer `deadlineAt − ctx.now`).

- [ ] **Step 1: Failing tests** `test/control.test.ts`: Pause in thinking bei 20 s Rest → Phase `paused`, `remainingMs 20_000`; resume 60 s später → `deadlineAt = now + 20_000`, Phase `thinking`; `answer.submit` während Pause → `INVALID_TRANSITION`; `score.adjust +3` → Delta `adjust`; Undo nach correct → Score zurück, Reveal entfernt, Delta `undo −1`, Phase `answering`, A aktiv; zweimal Undo nach correct+wrong → Zustand vor beidem; **`undo reverts auto round end`**: letzte Antwort gefunden → round_resolution; undo → `answering`, Reveal weg; Undo über `round.next` hinweg → `NOTHING_TO_UNDO`; Undo leer → `NOTHING_TO_UNDO`; Spieler ruft undo → `FORBIDDEN`; Invariante: nach jeder Sequenz `Σ ScoreDeltas == Σ player.score`.
- [ ] **Step 2–4:** FAIL → implementieren (`handlers/control.ts`, Undo in `apply.ts`) → PASS.
- [ ] **Step 5:** Commit `feat(engine): pause/resume, score adjustments and snapshot undo`.

### Task 9: Projektionen, Leak-Schutz, Fuzz-Invarianten, State-Machine-Doku

**Interfaces:**

- Produces (`projection.ts`):
  - `projectHost(state): HostView` – alles außer `undoStack` (stattdessen `undoAvailable: number` und `lastUndoable: Command['type']|null`), plus `pendingMatch: MatchResult|null` für den offenen Versuch (via `matchAnswer` mit `config.fuzzyThreshold`).
  - `projectPlayer(state, playerId): PlayerView` und `projectPublic(state): PublicView` mit identischer Basis `PublicView = { gameId, version, phase, pausedFrom: Phase|null, config: Pick<GameConfig,'mode'|'rounds'|'showAnswerCount'|'answerSeconds'|'thinkingSeconds'>, roundNumber, totalRounds, question: { prompt, category, description, hints, source, asOf, ordered, answerCount: number|null, mediaRef } | null, slots: ({ index, rank: number|null, revealed: { text, byPlayerId, points } | null })[] | null, players: { id, name, avatarSeed, score, ready, thinkingDone, sittingOut, isActive }[], activePlayerId, timer: TimerState|null, lastAttempt: { playerId, verdict, text: string|null, answerText: string|null } | null, roundEndReason, results: ReturnType<typeof computeResults> | null }`; `PlayerView` ergänzt `me: { playerId, canAnswer: boolean, notesEditable: boolean }`.
  - `question` ist `null` in `lobby` und `round_prep` (Frage erst ab Einführung sichtbar). `slots` nur wenn `showAnswerCount`, sonst nur aufgedeckte Einträge als Liste. `rank` nur bei `ordered`. `lastAttempt.text` nur wenn `showWrongAnswersPublicly` oder Verdict `correct`; Text eines `pending` Versuchs nie öffentlich.
- `test/leak.test.ts`: **Pflicht-Sicherheitstest** – Bundesländer-Spiel durch alle Phasen treiben; in jeder Phase `JSON.stringify(projectPlayer(...))` und `projectPublic(...)` dürfen keinen Text und keinen Alias einer unaufgedeckten Antwort enthalten (Prüfung per `includes` gegen jede Antwort, case-insensitive, Wortgrenzen). Nach `reveal.all` dürfen sie es.
- `test/fuzz.test.ts`: 300 Seeds × 200 zufällige Kommandos (zufälliger Actor, zufällige Payloads aus gültigen IDs): `apply` wirft nie; Version monoton; `Σ ScoreDeltas == Σ scores`; bei `ok:false` bleibt State unverändert; Phase ∈ Phase-Union; `activePlayerId` ist null oder ein nicht entfernter Spieler.
- `docs/game-state-machine.md`: Mermaid-`stateDiagram-v2` aller Phasen, Tabelle Kommando → Phasen → Rolle → reversibel (aus `TRANSITIONS`), Fehlercodes, Timer-/Pause-/Neustartstrategie, Undo-Grenzen. Ein Test `docs-sync.test.ts` prüft, dass jedes Kommando aus `TRANSITIONS` im Dokument vorkommt.

- [ ] **Step 1:** Failing tests (`projection.test.ts`, `leak.test.ts`, `fuzz.test.ts`, `docs-sync.test.ts`).
- [ ] **Step 2–4:** FAIL → implementieren → PASS. Ganze Suite: `pnpm typecheck && pnpm lint && pnpm test` grün.
- [ ] **Step 5:** Commit `feat(engine): role projections, leak test, fuzz invariants, state machine docs`.
