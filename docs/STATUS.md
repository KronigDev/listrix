# Arbeitsstand Listrix

Letzte Aktualisierung: 2026-12-03

## Pläne

| Plan                       | Status    |
| -------------------------- | --------- |
| 1 Fundament + Game Engine  | in Arbeit |
| 2 Server + PostgreSQL      | offen     |
| 3 Branding, Design, Web    | offen     |
| 4 Betrieb (Docker, Backup) | offen     |
| 5 QA, Doku, Release        | offen     |

## Entscheidungen

Siehe `docs/superpowers/specs/2026-12-03-listrix-design.md` §10 sowie Ledger-Rulings.

## Testresultate

Werden je Plan mit Befehl und tatsächlichem Ergebnis eingetragen.

- 2026-12-03, Plan 1: `pnpm test` → 18 Testdateien, 149 Tests bestanden (inkl. Fuzz 300 Seeds × 200 Kommandos, Leak-Test); `pnpm typecheck` und `pnpm lint` ohne Fehler.

## Bekannte offene Kleinigkeiten (aus Review Plan 1)

- Schema prüft Kollisionen nur nach `normalize`, nicht nach Umlaut-Faltung.
- Urteil „Duplikat“ verlangt nicht, dass die Lösung bereits aufgedeckt ist.
- Fuzzy-Vorschläge werden bei jeder Host-Projektion neu berechnet.
- Zwei Engine-Tests könnten schärfer prüfen (stale judge, Undo nach Rundenende).
