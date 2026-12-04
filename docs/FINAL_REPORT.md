# Abschlussbericht Listrix

Stand: 2026-12-04. Grundlage: Auftrag `docs/auftrag.md`, Design-Spezifikation
`docs/superpowers/specs/2026-12-03-listrix-design.md`, Pläne 1–5 unter `docs/superpowers/plans/`.
Alles lief lokal; es wurde nichts gepusht, veröffentlicht oder bei externen Diensten angelegt.

## Was geliefert ist

- **Spiel:** Engine (`packages/game-engine`) mit State Machine, Modi, Timern, Undo, Rollen-Projektionen;
  autoritativer Server (Fastify, Socket.IO, Drizzle, PostgreSQL) mit Transaktion + Zeilensperre, Versions- und
  Idempotenzprüfung je Aktion, Wiederherstellung nach Neustart (laufende Spiele werden pausiert).
- **Oberflächen:** Start, Setup, Login, Übersicht, Fragenset-Bibliothek und Editor (eigene Listen, JSON/CSV,
  KI-Prompt), Lobby, Steuerpult mit Tastaturkürzeln, Spieleransicht mit privater Liste, Zuschauer, Präsentation
  (OBS, 1920×1080 und 1280×720), Ergebnisse, Verlauf, Verwaltung, Einstellungen mit persönlichen API-Tokens
  (`lxp_…`) für KI-Assistenten. Deutsch und Englisch vollständig, helles/dunkles Theme.
- **Marke:** Logo, Icons, Favicons, `BRAND.md`, `DESIGN.md` (Designwelt „Anzeigetafel mit Namensschildern“).
- **Betrieb:** Docker-Image (Node 26, Alpine, nicht-root, read-only), `compose.yaml` mit PostgreSQL 19 und eigenem
  Migrationsdienst, Backup/Restore/Probe-Restore (Bash und PowerShell), CI- und Release-Workflows,
  `docs/operations.md`.
- **Qualität:** Unit-/Integrationstests gegen echtes PostgreSQL, Playwright-E2E gegen den echten Stack,
  axe-Prüfung, reproduzierbarer Lasttest, Backup-Drill.
- **Open Source:** MIT-Lizenz, README, ARCHITECTURE, SECURITY, CONTRIBUTING, CODE_OF_CONDUCT, CHANGELOG, AUTHORS,
  NOTICE, THIRD_PARTY_LICENSES (generiert), Doku zu Regeln, API, WebSocket-Ereignissen, Rollen, Datenbank,
  Fragenset-Format und KI-Listen, Issue-/PR-Vorlagen, Dependabot, CodeQL.

## Tatsächlich ausgeführte Prüfungen (2026-12-04, Windows 11, Docker Desktop)

| Prüfung                                            | Ergebnis                                                                                                                                                                                                                               |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | ohne Fehler (format:check bemängelt nur lokale, nicht versionierte Cache-Dateien des Design-Werkzeugs unter `.impeccable/`)                                                                                                            |
| `pnpm test`                                        | 57 Testdateien, 480 Tests bestanden (Engine, Shared, Server gegen PostgreSQL 19 via Testcontainers, Web, Skripte)                                                                                                                      |
| `pnpm e2e`                                         | 12 Playwright-Tests bestanden (2,0 min): komplettes Spiel nach §32 (2× hintereinander stabil), Sicherheit/Isolation (5, inkl. Spieler-, Präsentations- und Zuschauer-Socket ab dem ersten Paket), Serverneustart, Barrierefreiheit (5) |
| axe (WCAG 2.0/2.1/2.2 A+AA)                        | 0 Verstöße auf 14 Ansichten × hell/dunkel und in laufender Runde (Steuerpult, Spieler, Präsentation)                                                                                                                                   |
| 375 px                                             | kein horizontaler Überlauf auf 13 Ansichten mit 12 Spielern, langen Namen, langer Frage, 30 Listeneinträgen                                                                                                                            |
| Tastatur                                           | Start → Beitritt → Spielerliste nur per Tastatur, Fokus an jeder Station sichtbar                                                                                                                                                      |
| Screenshots                                        | 186 Aufnahmen (375/768/1280/1440 px, Präsentation 1920 und 1280) gesichtet; Befunde in `docs/design-review.md` (3 Runden)                                                                                                              |
| Lasttest (`pnpm load`)                             | bis 100 Räume × 12 Spieler (1 300 Sockets) fehlerfrei; ab 50 × 12 ack p95 ≈ 1,9 s; bei 150 × 12 Fehler (Details `docs/performance.md`)                                                                                                 |
| Backup-Drill                                       | Backup, Probe-Restore, Restore, Schutz vor falscher Bestätigung und manipulierten Archiven erfolgreich (`docs/performance.md`, `docs/STATUS.md`)                                                                                       |
| Docker                                             | Image gebaut (amd64, zusätzlich arm64), Compose-Stack healthy, `/api/ready` 200 (Plan 4)                                                                                                                                               |

**Nicht ausgeführt:** die GitHub-Workflows (`ci.yml`, `release.yml`, `codeql.yml`) – nur geschrieben, nicht in
GitHub Actions gelaufen, kein actionlint. Kein Test auf echten Mobilgeräten oder in Firefox/Safari (Playwright nutzte
Chromium).

## Bitte bestätigen oder ersetzen

- **Rechteinhaber:** `LICENSE` nennt „Copyright (c) 2026 Niklas Kronig“ – aus der Git-Konfiguration übernommen, als
  Vorschlag. Ebenso `AUTHORS.md` und `NOTICE.md`.
- **Repository-URL:** überall Platzhalter `https://github.com/OWNER/listrix` (README, SECURITY, CHANGELOG,
  `.github/ISSUE_TEMPLATE/config.yml`, `compose.yaml`, `.env.example`, CI, `docs/operations.md`). Zur Laufzeit per
  `REPOSITORY_URL` überschreibbar; leer gelassen erscheint kein Link.
- **Kontakt im Code of Conduct:** `[INSERT CONTACT METHOD]` ist ein Platzhalter, weil keine Adresse ohne Zustimmung
  veröffentlicht werden sollte. `SECURITY.md` verweist auf GitHub Security Advisories unter der `OWNER`-URL.

## Abweichungen vom Auftrag

- **TypeScript 6.0.3 statt 7.0.2:** TS 7 hat keine stabile Compiler-API, `typescript-eslint` 8.74 verlangt `<6.1`.
- **Node lokal 24.11:** Container und CI verwenden Node 26 LTS; der Code ist mit `>=24.11` kompatibel.
- **`strict-dep-builds` abgeschaltet** (`--config.strict-dep-builds=false` in Image und CI): pnpm 12 wertet nicht
  freigegebene Build-Skripte als Fehler; die betroffenen Pakete (esbuild, protobufjs, ssh2, cpu-features) brauchen
  ihre Skripte nicht.
- **Raum anlegen ohne Fragenauswahl/Mischen:** der Server-Endpunkt hat dafür kein Feld; die Engine wählt die Fragen in
  Set-Reihenfolge. Der Auftragspunkt „Fragen auswählen/mischen“ ist damit offen.
- **Wordmark-Schrift Unbounded statt Space Grotesk** (Plan 3), Designrichtung ohne Rückfrage gewählt.

## Ohne Rückfrage getroffene Gestaltungsentscheidungen

Vorgabe war „alles bis zum Ende durch“. Die wichtigsten: Designwelt „Anzeigetafel mit Namensschildern“ in
Tafelblau `#0055FF` mit blauer Kopfleiste; Startseite mit geschwärztem Beispielbrett (verrät keine Antworten,
„selbst gehostet“ erscheint nirgends); Präsentation immer helles Brett auf dunklem Grund; Pass ohne Rückfrage;
Taste N in der Antwortphase = „Passen für aktiven Spieler“; Rückgängig-Knopf ohne Kommandonamen. Vollständig in
`docs/decisions/plan-3-rulings.md`.

## Entscheidungen (Rulings)

Alle Entscheidungen stehen mit Begründung und Kosten, falls falsch, in:

- `docs/superpowers/specs/2026-12-03-listrix-design.md` §10/§11 (Plan 1 und Grundsätzliches)
- `docs/decisions/plan-2-rulings.md` (Server/DB), `plan-3-rulings.md` (Marke/Design/Web), `plan-4-rulings.md`
  (Betrieb)
- Plan 5 (unten)

### Plan 5

- Host-Tastendrücke im E2E sind auf ≥ 300 ms Abstand getaktet: der Server begrenzt auf 20 Kommandos je 5 s und Socket
  und antwortet sonst `RATE_LIMITED` – ein Mensch drückt nicht schneller. Kosten, falls falsch: keine.
- Neustart-Test erwartet `paused` statt der ursprünglich geplanten unveränderten Phase: die Wiederherstellung
  pausiert laufende Spiele (Plan 2), damit niemand Zeit verliert; nach `game.resume` läuft das Überlegen mit der
  restlichen Zeit weiter. Kosten: keine.
- Einspaltige Grids werden global auf `minmax(0, 1fr)` begrenzt (statt jede Komponente einzeln zu korrigieren);
  ausgenommen sind Grids mit eigenen Spalten oder `grid-flow-col`. Kosten, falls falsch: ein Grid, das bewusst
  mehrere implizite Spalten nebeneinander nutzt, würde gestapelt.
- Sprachknöpfe heißen für Screenreader „DE – Deutsch“ (WCAG 2.5.3 verlangt den sichtbaren Text im Namen).
- Lasttest (Agent): Simulierte Spieler bekommen je eine eigene `X-Forwarded-For`-Adresse, damit die
  IP-Ratenbegrenzung den Test nicht verfälscht; gemessen wird das Windows-Working-Set statt RSS; der Backup-Drill lief
  gegen ein älteres lokal gebautes Image. `licenses` muss als `pnpm run licenses` aufgerufen werden (pnpm hat einen
  eingebauten Befehl gleichen Namens).
- Dokumentation (Agent): Copyright- und Kontakt-Platzhalter siehe oben; die Beispiele in
  `docs/question-set-format.md` werden von `scripts/docs/examples.test.ts` gegen die echten Schemas geprüft.

## Bekannte offene Punkte

- **Lasttest:** Ab etwa 50 Räumen × 12 Spielern steigt die Bestätigungszeit (p95) über 1 s; bei 150 × 12 scheitern
  Aktionen mit `UNAVAILABLE` (Pool-Wartezeit) oder Zeitüberschreitung. Empfehlungen in `docs/performance.md`.
- ~~Gelöschte Seed-Sets kehren beim Neustart zurück~~ — behoben (`seed_tombstones`, `b372d0e`).
- ~~Nicht verifiziert: ob `#hostStillValid` bei einem Datenbankfehler den Host trennt~~ — tat es (Raumprüfung); behoben
  und getestet (`c81a9f1`).
- ~~Gelegentliche Fehlschläge der Server-Integrationstests unter Docker-Last~~ — Ursachen reproduziert und behoben
  (`19cd0ee`).
- **Zurückgestellte Kleinigkeiten** aus den Reviews: siehe `docs/STATUS.md` und die Ruling-Dateien. Aus Plan 3:
  Engine-Code im Browser-Bundle/kein Route-Splitting (1,2 MB JS), fehlender Text für `errors.TIMEOUT`, Reconnect-Text
  weicht vom Plan-Wortlaut ab, Leertaste scrollt das Steuerpult nie, Ereignislog eines vorherigen Spiels bleibt nach
  Spielwechsel stehen, sessionStorage-Notizen bleiben nach „Verlassen“ liegen.

## Abschlussprüfung Plan 5

Unabhängige Prüfung (frischer Reviewer, Modell Opus) über `29dabd1..HEAD`: 0 kritisch, 2 wichtig, 7 klein.

Behoben, jeweils mit Test, der vorher fehlschlug:

- **Gescheitertes Speichern der privaten Liste wurde nie wiederholt, „Fertig“ ging trotzdem still raus.** Jetzt
  wartet `flush()` auf ein laufendes Speichern, meldet das Ergebnis, ein Fehlschlag wird erneut versucht und dem
  Spieler angezeigt (`notes.test`: „a failed save is retried…“, „flush waits for a save already in flight…“).
- **README nannte für Compose falsche Variablen** (`PUBLIC_ORIGIN` in `.env` wirkt nicht). Tabelle markiert jetzt
  Compose-/Image-Werte und nennt `LISTRIX_PUBLIC_ORIGIN`, `LISTRIX_PORT`, `LISTRIX_BIND`.
- Zusätzlich (klein, aber Kern des Auftrags): der Leck-Test prüft jetzt auch den Zuschauer-Socket, die Antworten von
  Frage 2 und den Anfangszustand; eine Prüfung, die nicht scheitern konnte, ist entfernt; der Neustart-Test wartet auf
  die Server-Bestätigung der Liste statt auf lokalen Zustand.

Entscheidung: Die Kategorie steht im Steuerpult als Abzeichen in der Phasenleiste; die zusätzliche Zeile über der
Frage wurde in der Designrunde bewusst entfernt (Reviewer hielt es für unbeabsichtigt) — Kosten, falls falsch: eine
Zeile Text.

Zurückgestellt (klein):

- Die globale Grid-Regel greift nicht bei Grids, die erst ab einem Breakpoint Spalten setzen (`sm:`/`lg:grid-cols-*`);
  darunter bleibt die implizite auto-Spalte. Der 375-px-Test fand auf den geprüften Ansichten keinen Überlauf.
- Grids in Flex-Zeilen können durch `minmax(0, 1fr)` schmaler als ihr Inhalt werden (z. B. Punktestand im
  Spielerkopf); heute ohne sichtbare Folgen.
- Doppeltes Werten: der Schutz im Steuerpult löst bei jeder Versionsänderung; ein zweites `answer.judge` würde vom
  Server per `expectedVersion` abgewiesen (nicht eigens getestet).
- `.lx-on-board` definiert `--lx-border-state` und die Schild-Schatten nicht um – nur relevant, wenn später
  Eingabefelder in die blaue Kopfleiste kommen.
- Kontrast des Auswahlrahmens auf aufgedeckten (blauen) Lösungszeilen im Steuerpult nicht eigens gemessen.

Nachtrag: Diese Punkte und die zurückgestellten Kleinigkeiten aus Plan 3 sind inzwischen erledigt; Entscheidungen
und Kosten stehen in `docs/decisions/plan-3-rulings.md` („Nacharbeit“). Bundle: Einstieg vorher 1.200 kB JS
(369,6 kB gzip) in einem Chunk plus 5,4 MB Sourcemaps; jetzt lädt die Startseite rund 636 kB (≈ 205 kB gzip) in
mehreren Chunks, größter Chunk 218 kB, keine Sourcemaps.
