# Listrix – Architektur- und Produktdesign

Stand: 2026-12-03 · Grundlage: `docs/auftrag.md` (vollständiger Entwicklungsauftrag, verbindlich)

Dieses Dokument hält fest, **wie** der Auftrag umgesetzt wird. Was gebaut wird, steht im Auftrag; hier stehen nur
Entscheidungen, Abweichungen und Präzisierungen. Bei Widerspruch gilt der Auftrag, außer eine Abweichung ist hier
ausdrücklich begründet.

## 1. Intent

Eine selbst gehostete, quelloffene (MIT) Listen-Quizshow für Spieleabende, Discord-Runden und Streams. Ein Moderator
führt die Show über ein Regiepult; Spieler sammeln privat Antworten und antworten reihum; eine Präsentationsansicht
zeigt nur Öffentliches. Qualitätsmaßstab: fühlt sich an wie ein ausgereiftes Produkt, nicht wie ein Prototyp.

**Ziele:** vollständig spielbare Show mit drei Modi, autoritativer Server, nichts Geheimes beim Client, PostgreSQL als
einzige Persistenz, `docker compose up -d --build` unter Linux, echte Tests.

**Nicht-Ziele:** horizontale Skalierung, Konten für Spieler, Medien-Uploads in v1 (nur optionale Medien-_Referenzen_
als Text/URL ohne serverseitigen Abruf → kein SSRF-Risiko), Mandantenfähigkeit.

**Anti-Ziele:** generische KI-Optik; Lösungen, die per DevTools sichtbar sind; Spielzustände, die nach einem Fehler
dauerhaft kaputt sind; erfundene Testergebnisse, Statistiken oder Quellen.

## 2. Versionen (neueste stabile, geprüft am 2026-12-03)

| Komponente                            | Version                                              | Anmerkung                                                                                                                                                               |
| ------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js                               | 26 LTS (Image `node:26.14.0-alpine`)                 | Lokal läuft Node 24.11; Code bleibt kompatibel zu `>=24.11`, Container und CI nutzen 26                                                                                 |
| pnpm                                  | 12.26.0                                              | über `packageManager` gepinnt                                                                                                                                           |
| PostgreSQL                            | 19.0 (`postgres:19.0-alpine`)                        | offizielles Image                                                                                                                                                       |
| TypeScript                            | 6.0.3                                                | **Abweichung:** TS 7.0.2 ist aktuell, hat aber keine stabile Compiler-API; `typescript-eslint` 8.74 verlangt `<6.1`. Upgrade, sobald typescript-eslint TS 7 unterstützt |
| React / React DOM                     | 19.3.1                                               |                                                                                                                                                                         |
| Vite / @vitejs/plugin-react           | 8.4.1 / 6.3.1                                        |                                                                                                                                                                         |
| Tailwind CSS                          | 4.3.5 (`@tailwindcss/vite`)                          |                                                                                                                                                                         |
| radix-ui                              | 1.8.1                                                | Primitive für Dialog, Popover, Dropdown, Tabs, Tooltip, Switch, Select                                                                                                  |
| motion                                | 14.14.0                                              |                                                                                                                                                                         |
| react-router                          | 8.5.3                                                |                                                                                                                                                                         |
| @tanstack/react-query                 | 5.108.4                                              | nur HTTP-Daten (Bibliothek, Admin); Spielzustand kommt über Socket                                                                                                      |
| @dnd-kit/core / sortable              | 6.3.1 / 10.0.0                                       |                                                                                                                                                                         |
| i18next / react-i18next               | 27.2.10 / 18.0.3                                     | de (Standard) + en                                                                                                                                                      |
| Fastify                               | 5.12.8 + @fastify/cookie, helmet, rate-limit, static |                                                                                                                                                                         |
| Socket.IO                             | 4.8.4                                                |                                                                                                                                                                         |
| Zod                                   | 4.6.7                                                | gemeinsame Schemas                                                                                                                                                      |
| Drizzle ORM / Kit                     | 0.45.4 / 0.31.11                                     | 1.0 ist erst RC → stabile 0.45                                                                                                                                          |
| pg                                    | 8.23.1                                               | Pool                                                                                                                                                                    |
| @node-rs/argon2                       | 2.2.2                                                | Argon2id, Prebuilds für musl/arm64                                                                                                                                      |
| pino                                  | 10.4.0                                               | strukturierte Logs (Fastify-Logger)                                                                                                                                     |
| Vitest                                | 5.1.2                                                |                                                                                                                                                                         |
| Playwright                            | 1.65.2                                               |                                                                                                                                                                         |
| @testcontainers/postgresql            | 12.2.2                                               | echtes PostgreSQL 19 in Integrationstests                                                                                                                               |
| ESLint / typescript-eslint / Prettier | 10.16.0 / 8.74.0 / 3.10.2                            |                                                                                                                                                                         |

## 3. Struktur

```
apps/web            React-SPA (Vite) – alle Ansichten
apps/server         Fastify + Socket.IO + Drizzle, CLI (create-admin, migrate, retention)
packages/game-engine  reine, deterministische Spiellogik (kein IO)
packages/shared     Zod-Schemas, DTO-Typen, Event-Namen, Fehlercodes, Antwort-Normalisierung
assets/brand        Original-Logos und generierte Icons
content/question-sets  mitgelieferte Fragensets (JSON, Importformat)
docker/             Dockerfile, Postgres-Init-Skripte
scripts/            backup.sh, restore.sh, Asset-Generierung, Lasttest
tests/e2e           Playwright
docs/               Dokumentation
```

**Begründete Abweichung:** `packages/ui` und `packages/config` entfallen. UI-Komponenten haben genau einen Verbraucher
(apps/web) – ein eigenes Paket wäre eine Abstraktion ohne Nutzen. Gemeinsame Konfiguration liegt als
`tsconfig.base.json`, `eslint.config.js`, `.prettierrc` im Wurzelverzeichnis.

## 4. Game Engine

`packages/game-engine` exportiert eine reine Funktion:

```ts
apply(state: GameState, cmd: Command, ctx: { now: number; actor: Actor; random: () => number })
  → { ok: true; state: GameState; events: DomainEvent[]; scoreDeltas: ScoreDelta[]; timer: TimerIntent }
  | { ok: false; error: EngineErrorCode }
```

- `GameState` enthält: Konfiguration, Fragen-Snapshot (inkl. Lösungen), Spieler (id, Reihenfolge, Status), Phase,
  Rundenindex, aktiver Spieler, aufgedeckte Antworten (mit Finder), Versuche der Runde, Fehlversuche seit letzter
  richtiger Antwort, Timer (`deadlineAt` oder `remainingMs` bei Pause), Pausenstapel (`resumePhase`), Undo-Stapel,
  Punktestände (abgeleitet aus Buchungen im State), Version.
- **Phasen:** `lobby, round_prep, round_intro, thinking, thinking_done, player_select, answering, answer_submitted,
answer_review, round_resolution, standings, finished, paused, aborted`. Übergangstabelle mit Rollenrecht je Kommando;
  alles andere → `INVALID_TRANSITION` / `FORBIDDEN`.
- **Modi** sind Strategien (`classic`, `round_robin`, `ranking`) mit Hooks: `afterCorrect`, `afterWrong`,
  `pointsFor(answer)`. Eine Engine, keine Duplikate.
- **Timer:** absolute `deadlineAt` (Serverzeit). Die Engine erzeugt nur `TimerIntent` (`set(deadline) | clear`);
  der Server plant daraus einen `setTimeout`, der das Systemkommando `timer.expire` mit erwarteter Version sendet.
- **Undo:** reversible Kommandos legen den vorherigen State (ohne Undo-Stapel) auf den Stapel (max. 50). `undo`
  stellt ihn wieder her und erzeugt kompensierende Punktebuchungen. Nicht reversibel: Rundenwechsel über Rundengrenzen
  hinweg zurück, Spielende, Abbruch, Spieler-Entfernung. Grenzen werden dokumentiert.
- **Projektionen:** `projectHost`, `projectPlayer(playerId)`, `projectPublic` (Zuschauer + Präsentation). Nur
  `projectHost` enthält Lösungen/Aliasse. Öffentliche Projektionen enthalten nur aufgedeckte Antworten und – falls
  konfiguriert – die Anzahl offener Plätze. Ranking-Modus zeigt Platznummern; ungeordnete Listen nicht.
- **Antworterkennung** (`packages/shared/matching`): NFKC, Kleinschreibung, Trimmen/Zusammenfassen von Leerzeichen,
  Umlaut-Faltung (ä→ae, ß→ss) als zweite Stufe, Satzzeichen entfernen; exakte Treffer auf Antwort/Alias = „sicher“;
  Damerau-Levenshtein-Ähnlichkeit ≥ konfigurierbarer Schwelle = „Vorschlag“. Automatisch akzeptiert wird nie –
  der Moderator bestätigt (exakter Treffer ist vorausgewählt, Enter bestätigt). Läuft nur serverseitig.

## 5. Persistenz und Konsistenz

- PostgreSQL 19, Drizzle-Schema + generierte SQL-Migrationen (versioniert im Repo).
- Tabellen (Auswahl): `users, sessions, setup_tokens, question_sets, question_set_versions (unveränderlicher JSONB-
Snapshot), questions, answers, answer_aliases, rooms, room_invitations, room_participants, game_sessions (state
JSONB, version int, status), score_transactions, answer_attempts, game_events (action_id UNIQUE pro Raum,
payload, state_before für Undo-Audit), private_notes (participant_id, round_index, items JSONB), game_history,
instance_settings, audit_log`. Rollen als Enum-Spalte `role` (admin|moderator) mit CHECK; eine eigene
  Rollentabelle wäre bei zwei festen Rollen Überbau – dokumentierte Abweichung.
- **Jede Spielaktion:** In-Prozess-Warteschlange pro Raum (Reihenfolge) → Transaktion → `SELECT … FOR UPDATE` auf
  `game_sessions` → Versionsprüfung → `apply` → State, Events, Buchungen, Versuche schreiben → COMMIT → erst dann
  Broadcast/ACK. Doppelte `actionId` → idempotente Antwort mit dem gespeicherten Ergebnis.
- Punktestand = Summe der `score_transactions` (inkl. Kompensationen bei Undo); ein Integritätstest prüft
  Gleichheit von State-Scores und Buchungssumme.
- **Neustart:** Heartbeat schreibt alle 10 s `instance_settings.last_heartbeat_at`. Beim Start werden Spiele in
  zeitgesteuerten oder aktiven Phasen pausiert mit `remainingMs = max(0, deadlineAt − last_heartbeat_at)`. Notizen,
  Punkte und Aufdeckungen bleiben erhalten; der Moderator setzt fort.
- **DB-Rollen:** Owner (`listrix_owner`, Migrationen) und Runtime (`listrix_app`, nur DML auf Schema `listrix`).
  Ein Init-Skript im Postgres-Container legt die Runtime-Rolle an. Ein einmaliger Compose-Dienst `listrix-migrate`
  (gleiches Image) migriert mit Owner-Rechten; die App läuft nur mit Runtime-Rechten. Das ist der einzige
  Zusatzcontainer, begründet durch Rechtetrennung.
- Kein Host-Port für die DB, internes Netz (`internal: true`).

## 6. Sicherheit

- Moderator/Admin: opake 256-bit-Session-Tokens im HttpOnly-Cookie `lx_sid` (SameSite=Lax, Secure bei HTTPS); DB
  speichert nur SHA-256. Rotation bei Login und Passwortwechsel, absolute + Idle-Ablaufzeit, Widerruf.
- Argon2id (m=19 MiB, t=2, p=1 – OWASP-Minimum) für Passwörter.
- CSRF: zustandsändernde HTTP-Requests verlangen exakten `Origin`-Abgleich **und** Header `X-Listrix-CSRF` (Double
  Submit gegen Cookie `lx_csrf`).
- Spieler: raumgebundenes Teilnehmer-Token (256 bit) im HttpOnly-Cookie pro Raum (`lx_p_<roomId>`), DB speichert Hash.
  Reconnect/Reload stellt Identität wieder her; zweiter Tab übernimmt die Verbindung (ältere Socket wird getrennt).
- Socket.IO: Origin-Prüfung beim Handshake (CSWSH-Schutz), Auth aus Cookies, jede Aktion: Zod-Validierung, Rolle,
  Raum, aktueller Teilnehmer, Phase, Version, Rate-Limit pro Socket. Räume per Socket.IO-Room isoliert; Payloads
  werden pro Rolle projiziert und gezielt an `host:<room>`, `player:<participant>`, `public:<room>` gesendet.
- Zuschauer-/Präsentations-Links: 192-bit-Tokens, widerrufbar.
- Helmet mit strikter CSP (`default-src 'self'`, keine Inline-Skripte), Body-Limits, Längenlimits in Schemas,
  `Object.create(null)`/Zod-Strip gegen Prototype Pollution, Rate-Limits für Login/Join/PIN.
- Trusted Proxy nur per explizitem `TRUST_PROXY` (CIDR/Hop-Anzahl).
- Bootstrap: Solange kein Admin existiert, erzeugt der Server beim Start einen einmaligen Setup-Token (Log-Ausgabe +
  Datei im Volume, 60 min gültig). `/setup` verlangt diesen Token. Alternativ CLI
  `docker compose exec listrix-app node dist/cli.js create-admin`.

## 7. Oberfläche

- Designarbeit nach Taste (`design-taste-frontend`), Emil Kowalski (`emil-design-eng`, `animate`) und Impeccable
  (`impeccable`), festgehalten in `DESIGN.md`.
- Regiepult als dreispaltiges Layout ohne Seitenwechsel (Spieler/Reihenfolge · Frage/Lösungen/Eingang ·
  Timer/Aktionen/Log), Tastenkürzel mit Hilfedialog.
- Spieler-UI mobil zuerst: Antwortliste mit Sofort-Eingabe, Mehrfach-Einfügen, Drag-and-drop, lokale Zwischenspeicherung
  (nur eigene Notizen, sessionStorage) + Server-Autosave (entprellt).
- Präsentation 16:9, skaliert per `clamp`/Container Queries, optional transparenter Hintergrund (`?transparent=1`).
- Schriften lokal via `@fontsource-variable` (OFL); Auswahl im Design-Schritt.
- Themes: hell/dunkel/System, gespeichert in `localStorage` + `prefers-color-scheme`.

## 8. Tests

- Engine: Vitest, deterministisch (Fake-Zeit, Seed-Zufall), alle Regelpfade.
- Server: Vitest + Testcontainers (PostgreSQL 19), HTTP via `fastify.inject`, Sockets via `socket.io-client`.
  Sicherheits-Tests: kein Lösungstext in Spieler-/Public-Payloads (Payload-Scan), fremde Notizen, fremde Räume,
  manipulierte Aktionen, Idempotenz, Nebenläufigkeit.
- E2E: Playwright gegen gebaute App + Testcontainer-DB, mehrere Browser-Kontexte, Szenario aus Auftrag §32.
- Visuelle QA: Screenshot-Suite in 5 Viewports × 2 Themes, axe-core.
- Lasttest: Node-Skript mit N Socket-Clients über M Räume, Messung dokumentiert.

## 9. Was dem Umsetzer überlassen bleibt

Konkrete Komponentenaufteilung, genaue Tokens und Farben im Rahmen von BRAND/DESIGN, Inhalte der Fragensets (geprüfte
Fakten mit Quellen), Formulierungen der UI-Texte.

## 10. Calls, die ich ohne Rückfrage getroffen habe

- Rechteinhaber-Vorschlag aus Git: „Niklas Kronig“ – als Vorschlag markiert, im Abschlussbericht zur Bestätigung.
- Repository-URL: Platzhalter `https://github.com/OWNER/listrix`, konfigurierbar per `LISTRIX_REPOSITORY_URL`.
- TypeScript 6.0.3 statt 7.0.2 (Kompatibilität, siehe oben).
- Kein `packages/ui`/`packages/config`; keine Rollentabelle; Zusatzdienst `listrix-migrate`.
- Medien nur als Referenz-Text, kein Upload in v1.

## 11. Nachtrag 2026-12-03: eigene Listen und API für KI-Assistenten

Wunsch des Auftraggebers: Nutzer sollen eigene Listen anlegen können, und eine API soll es einer KI ermöglichen, das
Anlegen zu übernehmen.

- Eigene Listen = eigene Fragensets mit eigenen Fragen und Antwortlisten (Editor, Import/Export) – für jeden
  Moderator, privat oder instanzweit veröffentlicht.
- **Persönliche API-Tokens:** Moderatoren erzeugen in den Einstellungen Tokens (Name, optional Ablaufdatum, Scope
  `question-sets:read` / `question-sets:write`). Format `lxp_<32 Byte base64url>`, in der DB nur SHA-256, Klartext nur
  einmal bei Erstellung sichtbar, widerrufbar, `last_used_at`. Bearer-Requests nutzen keine Cookies und sind deshalb
  vom CSRF-Schutz ausgenommen; Cookie-Sitzungen gelten auf diesen Routen nicht als Ersatz. Rate-Limit 60/min pro Token.
- **Versionierte API** `/api/v1`: `GET/POST /question-sets`, `GET/PUT/DELETE /question-sets/:id`,
  `POST /question-sets/:id/questions` (Fragen anhängen), `POST /question-sets/:id/publish`,
  `POST /question-sets/validate` (Trockenlauf mit Fehlerpfaden). Payload = `listrix.question-set`-Format.
- **Beschreibung für Maschinen:** `GET /api/v1/openapi.json` (OpenAPI 3.1) und
  `GET /api/v1/schema/question-set.json` (JSON Schema, aus dem Zod-Schema erzeugt). Beide ohne Anmeldung abrufbar.
- **UI „Mit KI erstellen“:** kopierfertiger Prompt (Format, Regeln, Beispiel, wahlweise API-Aufruf mit Token oder
  JSON zum Import) und Import-Vorschau mit Validierung. Listrix ruft selbst keine externe KI auf.
