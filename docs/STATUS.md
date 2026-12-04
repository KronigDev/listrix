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

Nacharbeit (Fragenauswahl, Server-, Web- und Betriebs-Kleinigkeiten, zwei Leistungsrunden): fertig. Offene Punkte:
keine. Gesamtübersicht in `docs/FINAL_REPORT.md`.

## Entscheidungen

Siehe `docs/superpowers/specs/2026-12-03-listrix-design.md` §10 und §11, `docs/decisions/` (Pläne 2–4) und
`docs/FINAL_REPORT.md` (Plan 5, Abschluss und Gesamtübersicht).

## Testresultate

Je Stand mit Befehl und tatsächlichem Ergebnis.

- 2026-12-03, Plan 1: `pnpm test` → 18 Testdateien, 149 Tests bestanden (inkl. Fuzz 300 Seeds × 200 Kommandos,
  Leak-Test); `pnpm typecheck` und `pnpm lint` ohne Fehler.
- 2026-12-03, Plan 2: `pnpm test` → 313 Tests bestanden (echte PostgreSQL 19 via Testcontainers); Abschlussreview:
  6 wichtige Befunde behoben.
- 2026-12-03, Plan 3: `pnpm test` grün; Abschlussreview: 3 kritische und 2 wichtige Befunde behoben.
- 2026-12-03, Plan 4: `pnpm test` → 43 Testdateien, 356 Tests bestanden (inkl. `scripts/ops/ops.test.ts` gegen echtes
  PostgreSQL); `docker build` (amd64 und arm64), `docker compose up -d --build` → migrate exit 0, App und DB healthy,
  `/api/ready` 200; Backup-/Restore-Drill mit Bash- und PowerShell-Skripten erfolgreich.
- 2026-12-04, Plan 5: `pnpm test` → 57 Testdateien, 480 Tests; `pnpm e2e` → 12 Tests bestanden.
- 2026-12-04, Endstand nach der Nacharbeit: `pnpm typecheck`, `pnpm lint`, `pnpm format:check` ohne Fehler;
  `pnpm test` → 64 Testdateien, 595 Tests bestanden; `pnpm e2e` → 24 Tests bestanden (Chromium, Firefox, WebKit);
  Lasttest bis 150 × 12 fehlerfrei (`docs/performance.md`, „Endstand“); `compose.dev.yaml` mit Migration geprüft.

## Betrieb

- Image `docker/Dockerfile` (Node 26.14.0, Alpine 3.24, Digest), Stack `compose.yaml` (PostgreSQL 19.0, Digest),
  Entwicklungsdatenbank `compose.dev.yaml`, Ops-Skripte `scripts/ops/`, Workflows `.github/workflows/` (CI, Release,
  CodeQL, Deploy), Anleitung `docs/operations.md`.
- Produktion: <https://listrix.kronig.net>, automatisches Deployment bei jedem Push auf `main` nach grüner CI
  (Runner `listrix-prod`); Details in `docs/FINAL_REPORT.md`, „GitHub und Produktion“.
- Datenbankrollen: Bootstrap-Superuser `postgres` nur für Initialisierung und Betriebsskripte; `listrix_owner`
  (Migration) und `listrix_app` (Laufzeit) ohne Superuser-Rechte.

## Fragen auswählen und mischen

`GameConfig.questionIds` (geordnete Auswahl, ≥ `rounds`) und `GameConfig.shuffleQuestions` (Seed aus `ctx.random`
beim Spielstart, gespeichert als `questionSeed`); Server validiert gegen die Set-Version, Dialog „Raum erstellen“ mit
Fragenliste. Details: [rules.md](rules.md#fragen-auswählen-und-mischen), [api.md](api.md).
