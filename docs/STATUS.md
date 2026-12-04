# Arbeitsstand Listrix

Letzte Aktualisierung: 2026-12-04

## Pläne

| Plan                       | Status |
| -------------------------- | ------ |
| 1 Fundament + Game Engine  | fertig |
| 2 Server + PostgreSQL      | fertig |
| 3 Branding, Design, Web    | fertig |
| 4 Betrieb (Docker, Backup) | fertig |
| 5 QA, Doku, Release        | fertig |

## Entscheidungen

Siehe `docs/superpowers/specs/2026-12-03-listrix-design.md` §10 und §11, `docs/decisions/` (Pläne 2–4) und
`docs/FINAL_REPORT.md` (Plan 5 und Gesamtübersicht).

## Testresultate

Werden je Plan mit Befehl und tatsächlichem Ergebnis eingetragen.

- 2026-12-03, Plan 1: `pnpm test` → 18 Testdateien, 149 Tests bestanden (inkl. Fuzz 300 Seeds × 200 Kommandos, Leak-Test); `pnpm typecheck` und `pnpm lint` ohne Fehler.
- 2026-12-03, Plan 2: `pnpm test` → 313 Tests bestanden (echte PostgreSQL 19 via Testcontainers; Echtzeit, Sicherheit/Leak-Scan, Wiederherstellung, Aufbewahrung, Startpunkt); `pnpm typecheck`, `pnpm lint` ohne Fehler; Abschlussreview: 6 wichtige Befunde behoben.

- 2026-12-03, Plan 4: `pnpm typecheck`, `pnpm lint`, `pnpm test` → 43 Testdateien, 356 Tests bestanden (neu:
  `scripts/ops/ops.test.ts`, 6 Tests gegen echtes `postgres:19.0-alpine`: Backup + Rotation, Abbruch ohne/mit falscher
  Bestätigung, beschädigtes und manipuliertes Archiv, Restore inkl. Rechte, Probe-Restore).
  `docker build -f docker/Dockerfile -t listrix:local .` erfolgreich (amd64; zusätzlich `--platform linux/arm64` gebaut
  und `node -e process.arch` → `arm64`). `docker compose up -d --build` → `listrix-migrate` exited 0, App und DB
  `healthy`, `GET /api/ready` → 200 `{"status":"ready"}`, `GET /` → 200 HTML, Setup-Token im Log; App als UID 1000,
  `CapEff 0`, Root-FS read-only; `listrix_app` kann kein `CREATE TABLE` und sich nicht mit `postgres` verbinden.
  Drill gegen den Compose-Stack: Admin anlegen → `backup.sh` → Admin löschen → `restore.sh --confirm listrix` →
  Admin wieder da, `/api/ready` 200; `verify-backup.sh` → `Backup OK`; dasselbe mit `backup.ps1`/`restore.ps1`
  (falsche Bestätigung bricht ab). `docker compose up -d --wait` → Exit 0. Danach `docker compose down -v`.
  CI-/Release-Workflows nur geschrieben, nicht ausgeführt.

- 2026-12-03, Plan 3: `pnpm test` grün; Abschlussreview: 3 kritische und 2 wichtige Befunde behoben (siehe
  `docs/decisions/plan-3-rulings.md`).
- 2026-12-04, Plan 5: `pnpm typecheck`, `pnpm lint` ohne Fehler; `pnpm test` → 57 Testdateien, 480 Tests bestanden;
  `pnpm e2e` → 12 Playwright-Tests bestanden (Spiel §32, Sicherheit, Neustart, axe, 375 px, Tastatur); Lasttest und
  Backup-Drill siehe `docs/performance.md`. Abschlussreview: 2 wichtige Befunde behoben. Details: `docs/FINAL_REPORT.md`.

## Plan 4 – Betrieb

- Image `docker/Dockerfile` (Node 26.14.0, Alpine 3.24, Digest), Stack `compose.yaml` (PostgreSQL 19.0, Digest),
  Ops-Skripte `scripts/ops/`, Workflows `.github/workflows/ci.yml` und `release.yml`, Anleitung `docs/operations.md`.
- Entscheidungen: Migration als eigener Einmal-Dienst `listrix-migrate` (Spec §5); Restore ersetzt die Datenbank
  vollständig (DROP/CREATE + `pg_restore --single-transaction`) statt `--clean`, damit keine Objekte neuerer Stände
  übrig bleiben; Passwörter nur als Hex, weil sie in Datenbank-URLs stehen; `pnpm install` in Image und CI mit
  `--config.strict-dep-builds=false`, weil pnpm 12 nicht freigegebene Build-Skripte sonst als Fehler wertet (die
  betroffenen Pakete – esbuild, protobufjs, ssh2, cpu-features – brauchen ihre Skripte für Build und Tests nicht).
- Offen: Workflows wurden lokal nicht ausgeführt (kein actionlint). Erledigt: `listrix_owner` ist kein Superuser mehr
  (eigener Bootstrap-Superuser `postgres`, siehe `docs/decisions/plan-4-rulings.md`).

## Kleinigkeiten aus Review Plan 1 (erledigt)

- Schema prüft Antwort-/Alias-Kollisionen mit derselben Faltung (`fold`) wie die Antworterkennung.
- Urteil „Duplikat“ verlangt eine bereits aufgedeckte Lösung (`INVALID_PAYLOAD` ohne Lösung, sonst `NOT_REVEALED`).
- Der Antwortabgleich wird beim Erfassen eines Versuchs einmal berechnet und am offenen Versuch gespeichert.
- Engine-Tests für veraltete Urteile und Undo rund um das Rundenende prüfen Zustand, Punkte und Timer genau.

## Fragen auswählen und mischen

`GameConfig.questionIds` (geordnete Auswahl, ≥ `rounds`) und `GameConfig.shuffleQuestions` (Seed aus `ctx.random`
beim Spielstart, gespeichert als `questionSeed`); Server validiert gegen die Set-Version, Dialog „Raum erstellen“ mit
Fragenliste. Details: [rules.md](rules.md#fragen-auswählen-und-mischen), [api.md](api.md).

## Bekannte offene Kleinigkeiten (aus Review Plan 2)

Siehe `docs/decisions/plan-2-rulings.md`, Abschnitt „Zurückgestellte Kleinigkeiten“.
