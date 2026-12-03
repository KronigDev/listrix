# Arbeitsstand Listrix

Letzte Aktualisierung: 2026-12-03

## Pläne

| Plan                       | Status |
| -------------------------- | ------ |
| 1 Fundament + Game Engine  | fertig |
| 2 Server + PostgreSQL      | fertig |
| 3 Branding, Design, Web    | offen  |
| 4 Betrieb (Docker, Backup) | offen  |
| 5 QA, Doku, Release        | offen  |

## Entscheidungen

Siehe `docs/superpowers/specs/2026-12-03-listrix-design.md` §10 und §11 sowie `docs/decisions/plan-2-rulings.md`.

## Testresultate

Werden je Plan mit Befehl und tatsächlichem Ergebnis eingetragen.

- 2026-12-03, Plan 1: `pnpm test` → 18 Testdateien, 149 Tests bestanden (inkl. Fuzz 300 Seeds × 200 Kommandos, Leak-Test); `pnpm typecheck` und `pnpm lint` ohne Fehler.
- 2026-12-03, Plan 2: `pnpm test` → 313 Tests bestanden (echte PostgreSQL 19 via Testcontainers; Echtzeit, Sicherheit/Leak-Scan, Wiederherstellung, Aufbewahrung, Startpunkt); `pnpm typecheck`, `pnpm lint` ohne Fehler; Abschlussreview: 6 wichtige Befunde behoben.

## Bekannte offene Kleinigkeiten (aus Review Plan 1)

- Schema prüft Kollisionen nur nach `normalize`, nicht nach Umlaut-Faltung.
- Urteil „Duplikat“ verlangt nicht, dass die Lösung bereits aufgedeckt ist.
- Fuzzy-Vorschläge werden bei jeder Host-Projektion neu berechnet.
- Zwei Engine-Tests könnten schärfer prüfen (stale judge, Undo nach Rundenende).

## Bekannte offene Kleinigkeiten (aus Review Plan 2)

Siehe `docs/decisions/plan-2-rulings.md`, Abschnitt „Zurückgestellte Kleinigkeiten“.
