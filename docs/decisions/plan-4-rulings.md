# Plan 4 (Betrieb) – Entscheidungen

Jede Zeile: Entscheidung — Grund — Kosten, falls falsch.

- Node `26.14.0-alpine3.24`, PostgreSQL `19.0-alpine3.24`, per Tag+Digest gepinnt — geprüft mit `docker pull`/`imagetools inspect` — je eine Zeile zu ändern (`docs/operations.md`).
- Dockerfile unter `docker/Dockerfile` — Repo-Layout laut Auftrag §3 — `docker build -f docker/Dockerfile` nötig (CI/Doku tun das).
- Server läuft TypeScript direkt; Image behält pnpm-Workspace-Layout (gefiltertes `--prod`), kein `pnpm deploy` — Node führt kein TS aus `node_modules` aus — etwas größeres Image (72,5 MB komprimiert).
- `pnpm install` in Image/CI mit `--config.strict-dep-builds=false` — pnpm 12 bricht sonst bei esbuild/protobufjs/ssh2/cpu-features ab — braucht eine Abhängigkeit doch ihr Install-Skript, bricht der Build leise; sauberer wäre eine Allow-List in `pnpm-workspace.yaml`.
- Migrationen als One-Shot-Dienst `listrix-migrate` (Owner-Rechte), App wartet darauf — Rechtetrennung §5 — keine.
- Init-Skript legt `listrix_app` an, entzieht PUBLIC CONNECT; läuft nur beim ersten Start des Volumes — Modell des offiziellen Images — Passwortwechsel später per `ALTER ROLE` (dokumentiert).
- DB-Passwörter hex (`openssl rand -hex 32`) — stehen in `DATABASE_URL` — Sonderzeichen führen zu Verbindungsfehlern.
- `listrix_owner` bleibt Superuser des Containers — offizielles Image-Modell, nur für Migrate/Backup/Restore — schwächeres Least-Privilege (dokumentiert).
- Härtung: App/Migrate read-only, `cap_drop: ALL`, `no-new-privileges`, tmpfs `/tmp` 64 MB, Speicherlimits; DB nur nötige Capabilities; Backend-Netz `internal`, kein DB-Port — keine beobachtet.
- App-Port bindet standardmäßig `0.0.0.0` (`LISTRIX_BIND`/`LISTRIX_PORT`) — LAN-Hauptfall — kein IPv6 per Default.
- Restore: DB drop/create, dann `pg_restore --single-transaction --exit-on-error --no-owner` — `--clean` hinterlässt neuere Objekte — schlägt `pg_restore` fehl, ist die DB leer (Sicherheits-Backup existiert immer).
- Restore-Schutz: Prüfsumme + `pg_restore --list`, DB-Name als Bestätigung, Sicherheits-Backup `backups/pre-restore/`, danach Migration — Auftrag §29.
- Rotation nach Anzahl (`BACKUP_KEEP`, Standard 14) — deterministisch/testbar — Altersgrenze müsste ergänzt werden.
- PowerShell-Skripte via `docker compose cp`, nur ASCII — PS 5.1 zerstört Binär-Pipes/UTF-8 ohne BOM — Umlaute als ae/ue; kein `verify-backup.ps1`.
- Test-Hooks `LISTRIX_DB_EXEC`/`LISTRIX_COMPOSE` — Ops-Tests gegen `docker run`-Postgres ohne neue Abhängigkeiten — zwei zusätzliche Umgebungsvariablen.
- CI `ubuntu-24.04`, Node 24 + 26, inkl. `format:check`, Docker-Smoke mit Backup/Verify — nur ein echter Lauf validiert — erster Lauf evtl. rot.
- Release nur bei `v*.*.*`-Tags, amd64+arm64, `ghcr.io/<owner>/listrix`, SBOM/Provenance, Actions auf Commit-SHAs gepinnt — falscher Pin bricht ersten Lauf.
- Healthcheck per `node -e fetch('/api/ready')` — kein curl im Image — Compose startet bei DB-Ausfall nicht neu.

Offen: Workflows nie gelaufen (actionlint nicht ausgeführt); Health-Requests im Info-Log alle 15 s; kein Dev-Compose (optional laut Auftrag).
