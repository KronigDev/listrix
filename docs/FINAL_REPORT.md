# Abschlussbericht Listrix

Stand: 2026-12-04. Grundlage: Auftrag `docs/auftrag.md`, Design-Spezifikation
`docs/superpowers/specs/2026-12-03-listrix-design.md`, Pläne 1–5 unter `docs/superpowers/plans/`.
Repository: <https://github.com/KronigDev/listrix> (Branches `main` und `dev`).

## Was geliefert ist

- **Spiel:** Engine (`packages/game-engine`) mit State Machine, Modi, Timern, Undo, Rollen-Projektionen;
  autoritativer Server (Fastify, Socket.IO, Drizzle, PostgreSQL) mit Transaktion + Zeilensperre, Versions- und
  Idempotenzprüfung je Aktion, Wiederherstellung nach Neustart (laufende Spiele werden pausiert). Fragen eines Sets
  lassen sich beim Anlegen eines Raums auswählen, ordnen oder mischen.
- **Oberflächen:** Start, Setup, Login, Übersicht, Fragenset-Bibliothek und Editor (eigene Listen, JSON/CSV,
  KI-Prompt), Lobby, Steuerpult mit Tastaturkürzeln, Spieleransicht mit privater Liste, Zuschauer, Präsentation
  (OBS, 1920×1080 und 1280×720), Ergebnisse, Verlauf, Verwaltung, Einstellungen mit persönlichen API-Tokens
  (`lxp_…`) für KI-Assistenten. Deutsch und Englisch vollständig, helles/dunkles Theme. Routen werden nachgeladen
  (Einstieg ≈ 205 kB gzip, keine Sourcemaps in Produktion).
- **Marke:** Logo, Icons, Favicons, `BRAND.md`, `DESIGN.md` (Designwelt „Anzeigetafel mit Namensschildern“).
- **Betrieb:** Docker-Image (Node 26, Alpine, nicht-root, read-only), `compose.yaml` mit PostgreSQL 19, eigenem
  Migrationsdienst und Datenbankrollen ohne Superuser-Rechte für App und Migration, Backup/Restore/Probe-Restore
  (Bash und PowerShell), `compose.dev.yaml` für die Entwicklung, CI-, Release-, CodeQL- und Deploy-Workflow,
  `docs/operations.md`.
- **Qualität:** Unit-/Integrationstests gegen echtes PostgreSQL, Playwright-E2E gegen den echten Stack in Chromium,
  Firefox und WebKit, axe-Prüfung, reproduzierbarer Lasttest, Backup-Drill.
- **Open Source:** MIT-Lizenz, README, ARCHITECTURE, SECURITY, CONTRIBUTING, CODE_OF_CONDUCT, CHANGELOG (Keep a
  Changelog), AUTHORS, NOTICE, THIRD_PARTY_LICENSES (generiert), Doku zu Regeln, API, WebSocket-Ereignissen, Rollen,
  Datenbank, Fragenset-Format und KI-Listen, Issue-/PR-Vorlagen, Dependabot.

## Tatsächlich ausgeführte Prüfungen (2026-12-04, Windows 11, Docker Desktop)

| Prüfung                                            | Ergebnis                                                                                                                                                                  |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | ohne Fehler                                                                                                                                                               |
| `pnpm test`                                        | 64 Testdateien, 595 Tests bestanden (Engine, Shared, Server gegen PostgreSQL 19 via Testcontainers, Web inkl. echtem Bundle-Build, Skripte)                               |
| `pnpm e2e`                                         | 24 Playwright-Tests bestanden: Chromium (komplettes Spiel nach §32, Sicherheit/Isolation, Serverneustart, Barrierefreiheit), Firefox und WebKit (Spiel, Barrierefreiheit) |
| axe (WCAG 2.0/2.1/2.2 A+AA)                        | 0 Verstöße auf 14 Ansichten × hell/dunkel und in laufender Runde (Steuerpult, Spieler, Präsentation), in allen drei Browsern                                              |
| 375 px                                             | kein horizontaler Überlauf auf 13 Ansichten mit 12 Spielern, langen Namen, langer Frage, 30 Listeneinträgen                                                               |
| Tastatur                                           | Start → Beitritt → Spielerliste nur per Tastatur, Fokus an jeder Station sichtbar                                                                                         |
| Screenshots                                        | 186 Aufnahmen (375/768/1280/1440 px, Präsentation 1920 und 1280) gesichtet; Befunde in `docs/design-review.md` (3 Runden)                                                 |
| Lasttest (`pnpm load`)                             | Endstand: bis 150 Räume × 12 Spieler (1 950 Sockets) fehlerfrei, ack p95 0,49 s bei 100 × 12 und 0,68 s bei 150 × 12 (`docs/performance.md`)                              |
| Backup-Drill                                       | Backup, Probe-Restore, Restore (sh und ps1), Schutz vor falscher Bestätigung und manipulierten Archiven erfolgreich                                                       |
| Docker                                             | Image gebaut (amd64, zusätzlich arm64), Compose-Stack healthy, `/api/ready` 200, `listrix_owner` ohne Superuser-Recht; `compose.dev.yaml` mit Migration geprüft           |

Die GitHub-Workflows laufen im Repository; ihr Ergebnis steht im Abschnitt „GitHub und Produktion“.

## Abweichungen vom Auftrag

- **TypeScript 6.0.3 statt 7.0.2:** TS 7 hat keine stabile Compiler-API, `typescript-eslint` 8.74 verlangt `<6.1`.
- **Node lokal 24.11:** Container und CI verwenden Node 26 LTS; der Code ist mit `>=24.11` kompatibel.
- **Build-Skripte von Abhängigkeiten:** pnpm 12 führt sie nur nach Freigabe aus. Die betroffenen Pakete (esbuild,
  protobufjs, ssh2, cpu-features) brauchen ihre Skripte nicht und sind in `pnpm-workspace.yaml` (`allowBuilds`)
  ausdrücklich abgelehnt.
- **Wordmark-Schrift Unbounded statt Space Grotesk** (Plan 3), Designrichtung ohne Rückfrage gewählt.

## Ohne Rückfrage getroffene Gestaltungsentscheidungen

Vorgabe war „alles bis zum Ende durch“. Die wichtigsten: Designwelt „Anzeigetafel mit Namensschildern“ in
Tafelblau `#0055FF` mit blauer Kopfleiste; Startseite mit geschwärztem Beispielbrett (verrät keine Antworten,
„selbst gehostet“ erscheint dort nicht); Präsentation immer helles Brett auf dunklem Grund; Pass ohne Rückfrage;
Taste N in der Antwortphase = „Passen für aktiven Spieler“; Rückgängig-Knopf ohne Kommandonamen. Vollständig in
`docs/decisions/plan-3-rulings.md`.

## Entscheidungen (Rulings)

Alle Entscheidungen stehen mit Begründung und Kosten, falls falsch, in:

- `docs/superpowers/specs/2026-12-03-listrix-design.md` §10/§11 (Plan 1 und Grundsätzliches)
- `docs/decisions/plan-2-rulings.md` (Server/DB, inkl. Nacharbeit), `plan-3-rulings.md` (Marke/Design/Web, inkl.
  Nacharbeit), `plan-4-rulings.md` (Betrieb), `docs/performance.md` (Leistungsarbeit)
- Plan 5 und Abschluss (unten)

### Plan 5 und Abschluss

- Host-Tastendrücke im E2E sind auf ≥ 300 ms Abstand getaktet: der Server begrenzt auf 20 Kommandos je 5 s und Socket
  und antwortet sonst `RATE_LIMITED` – ein Mensch drückt nicht schneller. Kosten, falls falsch: keine.
- Neustart-Test erwartet `paused`: die Wiederherstellung pausiert laufende Spiele, damit niemand Zeit verliert; nach
  `game.resume` läuft das Überlegen mit der restlichen Zeit weiter. Kosten: keine.
- Einspaltige Grids werden global auf `minmax(0, 1fr)` begrenzt; ausgenommen sind Grids mit eigenen (auch
  breakpoint-präfixierten) Spalten oder `grid-flow-col`. Kosten, falls falsch: ein bewusst implizit mehrspaltiges
  Grid würde gestapelt.
- Sprachknöpfe heißen für Screenreader „DE – Deutsch“ (WCAG 2.5.3 verlangt den sichtbaren Text im Namen).
- Lasttest: simulierte Spieler bekommen je eine eigene `X-Forwarded-For`-Adresse, damit die IP-Ratenbegrenzung den
  Test nicht verfälscht; gemessen wird unter Windows das Working Set statt RSS.
- Beim Zusammenführen: Die schnelle Regie-Prüfung (eine Abfrage je Kommando) prüft zusätzlich ein ausstehendes
  Einmalpasswort; der Erstzustand mit Fragenkatalog wird in der Raum-Warteschlange gesendet, damit kein älterer Stand
  nach einem neueren ankommt. Kosten, falls falsch: keine.
- Gebündelte Ausführung: Wiederholt ein Client eine erfolgreiche Aktion (gleiche `actionId`) und enthält das Bündel
  sonst nichts Neues, wird der aktuelle Stand erneut veröffentlicht und der Timer neu geplant. Kosten, falls falsch:
  ein zusätzlicher `game:state` je Wiederholung.
- Healthchecks loggen erst ab `warn`. Kosten, falls falsch: erfolgreiche Health-/Ready-Antworten fehlen im Info-Log.
- Git-Historie vor der Veröffentlichung auf die GitHub-noreply-Adresse umgeschrieben (Zustimmung des Nutzers);
  Commit-Verweise in der Doku entsprechend angepasst.

## Abschlussprüfung Plan 5

Unabhängige Prüfung (frischer Reviewer, Modell Opus): 0 kritisch, 2 wichtig, 7 klein. Alle Befunde sind umgesetzt,
die wichtigen jeweils mit einem Test, der vorher fehlschlug (gescheitertes Speichern der privaten Liste wird jetzt
wiederholt und angezeigt; README nennt die richtigen Compose-Variablen); die kleinen in der Nacharbeit
(`docs/decisions/plan-3-rulings.md`, „Nacharbeit“).

## Offene Punkte

Keine. Alle in Reviews, Rulings und Messungen festgehaltenen Punkte sind umgesetzt und in den jeweiligen Dateien als
erledigt markiert.

## GitHub und Produktion

- **Repository:** <https://github.com/KronigDev/listrix>, öffentlich, Standard-Branch `main`, Entwicklung auf `dev`
  (Pull Requests und Dependabot gegen `dev`). Beschreibung, Themen und Homepage gesetzt; Regel „main und dev
  schützen“ verbietet Löschen und Force-Push. Workflows aus Forks brauchen immer eine Freigabe. Secret Scanning mit
  Push-Schutz und Dependabot-Sicherheitsupdates sind aktiv.
- **Workflows (2026-12-04):** Erster Push von `0df4154` auf `main`: CI grün (Node 24, Node 26, Docker-Image und
  Compose-Smoke-Test, 2 min 22 s), CodeQL grün, Deploy grün (1 min 29 s). Auf `dev` ebenso CI und CodeQL grün.
- **CodeQL-Befunde:** 5 Warnungen beim ersten Lauf. Behoben: Deploy holt nur noch `main` aus diesem Repository und
  deployt ausschließlich den geprüften Commit; Lizenztabelle maskiert auch `\`; zwei Tests ohne unverankerte Regex
  bzw. String-Ersetzung. Begründet geschlossen („won't fix“): Das Lasttest-Werkzeug schreibt absichtlich seine
  Messergebnisse in eine Datei.
- **Dependabot:** Zwei erste PRs (TypeScript 7, `@types/node` 26) begründet geschlossen; beide Major-Sprünge sind
  in `.github/dependabot.yml` ausgenommen (TypeScript 7: siehe „Abweichungen“; Node-Typen bleiben auf der kleinsten
  unterstützten Version 24).
- **Produktion:** <https://listrix.kronig.net> – Proxmox-LXC mit Debian 13, 2 Kerne, 2 GB RAM, 16 GB Disk,
  Docker 29.10 / Compose 5.8. Stack unter `/opt/listrix` (Dienstbenutzer `listrix` ohne Root, `.env` mit Rechten
  0600 außerhalb des Checkouts), Speichergrenzen App 512 MB und Datenbank 768 MB; im Leerlauf gemessen 54 MB bzw.
  57 MB. Der Reverse-Proxy (NPMplus) leitet mit TLS auf Port 8080 weiter, `TRUST_PROXY` steht auf genau dessen
  Adresse. Selbst gehosteter Runner `listrix-prod` als systemd-Dienst; jeder Push auf `main` deployt nach grüner
  CI automatisch.
- **Geprüft über die öffentliche Adresse:** Startseite 200 mit gültigem Zertifikat, `/api/ready` →
  `{"status":"ready"}`, HSTS-, CSP- und Frame-Header vorhanden, WebSocket-Verbindung (wss) erreicht die App und wird
  ohne Anmeldung mit `UNAUTHORIZED` abgewiesen.
- **Administrator:** bewusst nicht angelegt; die Einrichtung erfolgt durch den Betreiber mit dem Setup-Token.
