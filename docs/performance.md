# Performance, Lasttest und Backup-Test

Dieses Dokument enthält ausschließlich tatsächlich gemessene Werte (§31). Alle Zahlen stammen aus Läufen am
2026-12-03 und 2026-12-04 auf dem unten beschriebenen Rechner; maßgeblich ist der Abschnitt „Endstand“. Sie gelten für genau diese Umgebung und diese synthetische Last und
sind **keine Kapazitätszusage** für andere Hardware oder echte Spielabende.

**Betriebsmodell:** Listrix ist ein Einzelinstanz-Server (ein Node-Prozess, eine PostgreSQL-Datenbank). Horizontale
Skalierung (mehrere App-Instanzen, Socket.IO-Adapter, geteilter Zustand für Rate-Limits und Gnadenfristen) ist
**nicht implementiert und nicht getestet** und wird nicht zugesagt.

## Testumgebung

| Komponente     | Wert                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------ |
| CPU            | AMD Ryzen AI 7 350 w/ Radeon 860M, 8 Kerne / 16 logische Prozessoren                       |
| RAM            | 31,1 GiB                                                                                   |
| Betriebssystem | Windows 11 Home 10.0.26300 (x64)                                                           |
| Node.js        | v24.11.1 (Server und Lastgenerator)                                                        |
| PostgreSQL     | 19.0 (`postgres:19.0-alpine3.24`) in Docker Desktop 29.7.2, WSL2-VM mit 16 vCPU / 15,2 GiB |
| Anordnung      | Server, Datenbank-Container und Lastgenerator auf **demselben** Rechner                    |

Ermittelt mit `Get-CimInstance Win32_Processor`, `os.cpus()`/`os.totalmem()`, `process.version`,
`select version()` und `docker info`; die Werte stehen zusätzlich in jeder Ergebnisdatei (`environment`).

Einschränkungen der Umgebung, die die Zahlen beeinflussen:

- Lastgenerator und Server teilen sich CPU und Speicher. Der Lastgenerator verbrauchte je nach Stufe 4,6–44,7 % eines
  Kerns (Feld `loadGenerator`).
- Während der Läufe liefen auf dem Rechner weitere, nicht gemessene Docker-Container anderer Projekte sowie parallele
  Listrix-Testläufe (Screenshots/E2E auf anderen Ports). Ihre Last ist in den Zahlen nicht herausgerechnet.
- Windows statt Linux: Der Speicherwert ist das **Working Set** des Server-Prozesses (`WorkingSet64`), das Windows
  bei Speicherdruck verkleinern kann; unter Linux misst das Skript `VmRSS`.
- PostgreSQL läuft in der WSL2-VM von Docker Desktop, die Verbindung geht über die Docker-Portweiterleitung.

## Methode

`scripts/load/load-test.ts` startet (ohne `--origin`) denselben Stack wie die E2E-Tests (`apps/web/scripts/stack.ts`):
PostgreSQL im Container, Migration, echter Server `node apps/server/src/main.ts` mit Runtime-Rolle `listrix_app`.
Für den Test gesetzte Server-Variablen: `MAX_ROOMS=max(50, Räume)`, `MAX_PLAYERS_PER_ROOM=max(12, Spieler)` (nur
über dem Standard angehoben, also erst ab 75 Räumen) und `TRUST_PROXY=127.0.0.1`, damit jeder simulierte Spieler über
`X-Forwarded-For` eine eigene IP hat – sonst greift das Beitritts-Limit von 30 Anfragen pro Minute und IP, das für
echte Geräte gedacht ist. Alle anderen Werte sind Standard (u. a. `LOG_LEVEL=warn`; DB-Pool in den Läufen vom
2026-12-03 fest 10 Verbindungen, seit der Optimierung `DB_POOL_MAX=20`).

Ablauf je Stufe:

1. Ein Administrator wird über `/api/setup` angelegt und meldet sich an (Cookies, CSRF-Token, `Origin`-Header wie
   im Browser). Alle Räume gehören diesem einen Konto.
2. Räume werden nacheinander über `POST /api/rooms` mit dem ersten veröffentlichten mitgelieferten Fragenset angelegt
   (`thinkingSeconds`/`answerSeconds` = `null`, damit keine Timer den Ablauf verändern). Je Raum treten M Spieler
   parallel über `POST /api/join/:code` bei und verbinden sich mit `socket.io-client` (WebSocket, Teilnehmer-Cookie).
   Danach verbindet sich der Moderator-Socket.
3. Alle Räume spielen gleichzeitig `--rounds` Runden: `player.ready` (alle Spieler) → `game.start` → `round.intro` →
   `thinking.start` → jeder Spieler speichert dreimal Notizen (`notes:update`, 150–350 ms Abstand) und meldet
   `thinking.done` → `thinking.end` → `turns.open` → `turn.start` → M Antwortzüge (`answer.submit` des aktiven
   Spielers, `answer.judge` des Moderators; jeder dritte Versuch falsch) → `round.end` (falls die Runde noch läuft)
   → `standings.show` → `round.next`.
4. Der Moderator wartet vor jedem Kommando `--think-ms` (Standard 300 ms) und sendet `expectedVersion`. Die Last ist
   geschlossen: ein Raum sendet sein nächstes Kommando erst, wenn das vorige bestätigt und bei allen angekommen ist.

Messgrößen:

- **Kommando-Latenz (ack):** Senden von `game:command` bis zur Bestätigung des Servers, über alle Kommandos.
- **Fan-out:** Senden bis zum Zeitpunkt, an dem der **letzte** Spieler des Raums den neuen Stand (`game:state` mit
  Version ≥ bestätigter Version) erhalten hat. Da der Server erst nach COMMIT sendet und die Bestätigung danach
  zurückgibt, liegen Fan-out und ack fast gleichauf.
- **Notizen (ack):** `notes:update` bis Bestätigung.
- **Server-CPU/RAM:** alle 500 ms über eine dauerhaft laufende PowerShell (`Get-Process`, `TotalProcessorTime`,
  `WorkingSet64`); unter Linux direkt aus `/proc/<pid>`. CPU in Prozent **eines** Kerns (über 100 % möglich, weil
  Node neben dem Event-Loop weitere Threads hat, z. B. GC). Kein Zusatzpaket: `process.cpuUsage()` gilt nur für den
  eigenen Prozess, und `pidusage` nutzt unter Windows `wmic`, das in aktuellen Windows-11-Versionen fehlt.
- **PostgreSQL-Container:** `docker stats` (CPU in Prozent eines Kerns, Speicher).
- **DB-Verbindungen:** alle 500 ms `pg_stat_activity` über eine eigene Owner-Verbindung (nicht mitgezählt).

Ausgewertet werden nur Messpunkte während der Spielphase. Jede Stufe schreibt eine JSON-Datei nach
`scripts/load/results/` (git-ignoriert) und gibt dieselbe Zusammenfassung auf stdout aus. Der Container wird am Ende
(auch bei Fehlern und Strg+C) entfernt.

### Reproduzieren

Voraussetzungen: Docker, `npx -y pnpm@12.26.0 install`. Ports 8091/8092 sind für Screenshots/E2E reserviert; der
Lasttest nutzt standardmäßig 8095.

```sh
npx -y pnpm@12.26.0 load --rooms 1 --players 4 --rounds 2
node scripts/load/load-test.ts --rooms 10 --players 6 --rounds 2
node scripts/load/load-test.ts --rooms 25 --players 8 --rounds 2
node scripts/load/load-test.ts --rooms 50 --players 12 --rounds 2
node scripts/load/load-test.ts --rooms 75 --players 12 --rounds 2
node scripts/load/load-test.ts --rooms 100 --players 12 --rounds 2
node scripts/load/load-test.ts --rooms 150 --players 12 --rounds 2
```

Weitere Optionen: `--port`, `--think-ms`, `--attempts` (Antwortzüge je Runde), `--origin <url>` mit `--user` und
`LISTRIX_LOAD_PASSWORD` gegen eine laufende Instanz (optional `--pid` für CPU/RAM). Exit-Code 1, sobald ein Fehler
auftritt.

## Endstand (2026-12-04)

Gemessen nach beiden Optimierungsrunden (Stand von `dev` nach dem Zusammenführen aller Arbeitspakete) auf dem oben
beschriebenen Rechner, nacheinander, Port 8150, je Stufe ein Lauf mit 2 Runden. Während der Messung liefen keine
Listrix-Tests oder anderen Agenten; nur bereits laufende, unbeteiligte Container anderer Projekte waren gestartet
(ohne nennenswerte Last). Latenzen in Millisekunden, CPU in Prozent eines Kerns (Mittel bzw. Perzentil der
Spielphase).

### Antwortzeiten

| Räume × Spieler | Sockets | Kommandos (je s) | ack p50 | ack p95 | ack p99 | ack max | Fan-out p95 | Fan-out max | Notizen p95 | Fehler | Räume fertig |
| --------------- | ------: | ---------------: | ------: | ------: | ------: | ------: | ----------: | ----------: | ----------: | -----: | -----------: |
| 1 × 4           |       5 |         45 (3,8) |    14,9 |    25,1 |    32,7 |    32,7 |        25,2 |        32,7 |         7,0 |      0 |        1 / 1 |
| 10 × 6          |      70 |       590 (41,9) |    13,8 |    20,1 |    23,2 |    34,6 |        20,1 |        34,6 |         6,7 |      0 |      10 / 10 |
| 25 × 8          |     225 |    1 750 (111,2) |    20,1 |    98,0 |   119,4 |   149,2 |        98,0 |       149,2 |       115,4 |      0 |      25 / 25 |
| 50 × 12         |     650 |    4 350 (242,8) |    27,6 |   275,4 |   378,2 |   474,9 |       275,7 |       474,9 |       344,0 |      0 |      50 / 50 |
| 75 × 12         |     975 |    6 525 (346,0) |    43,5 |   387,4 |   532,4 |   677,4 |       387,4 |       677,4 |       498,4 |      0 |      75 / 75 |
| 100 × 12        |   1 300 |    8 700 (390,3) |   107,5 |   490,0 |   783,8 | 1 152,8 |       490,0 |     1 152,8 |       869,6 |      0 |    100 / 100 |
| 150 × 12        |   1 950 |   13 050 (432,8) |   230,3 |   675,7 | 1 184,6 | 1 700,5 |       675,7 |     1 700,5 |     1 160,0 |      0 |    150 / 150 |

### Ressourcen

| Räume × Spieler | Server-CPU Mittel |   p95 |   max | Working Set vor Spiel → max (MB) | PostgreSQL-CPU Mittel / max | PG-Speicher max (MB) | DB-Verbindungen max | davon aktiv p95 | Lastgenerator-CPU |
| --------------- | ----------------: | ----: | ----: | -------------------------------: | --------------------------: | -------------------: | ------------------: | --------------: | ----------------: |
| 1 × 4           |               3,6 |   8,3 |  22,1 |                    168,8 → 171,2 |                   1,7 / 6,1 |                 56,3 |                   4 |               0 |               2,0 |
| 10 × 6          |              14,9 |  40,3 |  49,2 |                    174,0 → 211,1 |                 13,5 / 24,9 |                 77,4 |                   9 |               3 |               6,5 |
| 25 × 8          |              32,8 |  85,2 |  93,7 |                    205,3 → 268,6 |                 36,8 / 80,9 |                117,3 |                  20 |              17 |              15,3 |
| 50 × 12         |              63,7 | 108,7 | 114,1 |                    212,2 → 266,5 |                74,2 / 151,7 |                147,9 |                  20 |              12 |              33,5 |
| 75 × 12         |              88,6 | 122,9 | 125,2 |                    232,0 → 331,4 |               102,7 / 157,8 |                169,1 |                  21 |              17 |              40,3 |
| 100 × 12        |              95,3 | 117,5 | 122,9 |                    235,4 → 380,4 |               116,9 / 168,2 |                177,9 |                  21 |              19 |              49,8 |
| 150 × 12        |             101,0 | 111,6 | 123,5 |                    253,3 → 427,8 |               123,1 / 145,3 |                198,9 |                  20 |              20 |              56,4 |

Aufbauzeit (Räume anlegen, beitreten, verbinden): 0,1 s (1 × 4), 0,7 s (10 × 6), 1,9 s (25 × 8), 4,4 s (50 × 12), 6,7 s (75 × 12), 8,6 s (100 × 12), 12,7 s (150 × 12).

Alle Stufen bis 150 Räume × 12 Spieler (1 950 Sockets) liefen fehlerfrei; alle Räume spielten zu Ende. ack-p95 blieb
bis 100 × 12 unter 0,5 s und lag bei 150 × 12 bei 0,68 s. Zum Vergleich die Ausgangsmessung vom 2026-12-03
(unten): 50 × 12 1,9 s, 100 × 12 6,7 s, 150 × 12 mit Fehlern. Der Server lastet ab 75 Räumen etwa einen Kern aus,
PostgreSQL gut einen Kern; beide zusammen sind der nächste Engpass.

## Ausgangsmessung (2026-12-03, vor der Optimierung)

Je Stufe ein Lauf mit 2 Runden. Latenzen in Millisekunden, CPU in Prozent eines Kerns.

### Antwortzeiten

| Räume × Spieler | Sockets | Kommandos (je s) | ack p50 |  ack p95 |  ack p99 |  ack max | Fan-out p95 | Fan-out max | Notizen p95 | Fehler                             |
| --------------- | ------: | ---------------: | ------: | -------: | -------: | -------: | ----------: | ----------: | ----------: | ---------------------------------- |
| 1 × 4           |       5 |         45 (3,8) |    18,8 |     33,9 |     57,2 |     57,2 |        33,9 |        57,2 |         8,8 | 0                                  |
| 10 × 6          |      70 |       590 (41,1) |    18,4 |     46,8 |     74,9 |     77,7 |        46,8 |        77,7 |        12,1 | 0                                  |
| 25 × 8          |     225 |    1 750 (101,0) |    29,5 |    253,8 |    402,3 |    455,0 |       253,8 |       455,0 |       176,2 | 0                                  |
| 50 × 12         |     650 |    4 350 (131,0) |   222,3 |  1 887,6 |  2 173,7 |  2 302,8 |     1 887,6 |     2 302,8 |     1 362,5 | 0                                  |
| 75 × 12         |     975 |    6 525 (138,9) |   438,8 |  3 699,2 |  4 811,0 |  5 568,6 |     3 699,3 |     5 568,6 |     1 353,1 | 0                                  |
| 100 × 12        |   1 300 |    8 700 (121,3) |   732,0 |  6 670,9 |  7 820,8 |  8 495,2 |     6 671,0 |     8 495,3 |     3 121,8 | 0                                  |
| 150 × 12 (A)    |   1 950 |    3 233 (108,9) |   554,4 | 10 161,4 | 11 028,4 | 11 410,1 |     5 216,0 |    11 410,2 |       294,0 | 131 – nur 19 von 150 Räumen fertig |
| 150 × 12 (B)    |   1 950 |   12 734 (113,4) | 1 389,9 | 12 501,1 | 14 248,7 | 14 995,4 |    12 501,1 |    14 995,4 |     6 737,8 | 31 – 135 von 150 Räumen fertig     |

„Sockets“ = Spieler + ein Moderator je Raum. Alle Räume der Stufen bis 100 × 12 haben ihr Spiel vollständig und
fehlerfrei beendet.

### Ressourcen

| Räume × Spieler | Server-CPU Mittel |   p95 |   max | Working Set vor Spiel → max (MB) | PostgreSQL-CPU Mittel / max | PG-Speicher max (MB) | DB-Verbindungen max | davon aktiv p95 | Lastgenerator-CPU |
| --------------- | ----------------: | ----: | ----: | -------------------------------: | --------------------------: | -------------------: | ------------------: | --------------: | ----------------: |
| 1 × 4           |               5,7 |  20,8 |  21,3 |                    178,2 → 181,7 |                   2,2 / 6,8 |                 58,2 |                   4 |               1 |               4,6 |
| 10 × 6          |              24,8 |  68,9 |  69,0 |                    181,9 → 232,3 |                 17,5 / 37,4 |                 79,7 |                  10 |               2 |               8,7 |
| 25 × 8          |              57,9 |  98,9 | 108,9 |                    211,7 → 311,4 |                48,9 / 100,8 |                 97,7 |                  10 |               8 |              18,8 |
| 50 × 12         |              98,0 | 116,6 | 128,5 |                    237,6 → 377,4 |                76,7 / 105,0 |                111,1 |                  11 |              10 |              34,4 |
| 75 × 12         |              95,3 | 117,1 | 129,0 |                    262,9 → 427,8 |                79,1 / 124,4 |                164,0 |                  11 |              10 |              39,0 |
| 100 × 12        |              90,5 | 120,2 | 134,6 |                    284,5 → 456,3 |                77,9 / 130,3 |                168,5 |                  11 |              10 |              34,8 |
| 150 × 12 (A)    |              53,5 | 107,2 | 116,9 |                    330,0 → 411,4 |                74,7 / 365,8 |                124,8 |                  10 |              10 |              44,7 |
| 150 × 12 (B)    |              86,7 | 119,5 | 136,8 |                    334,8 → 479,5 |                86,7 / 135,8 |                195,2 |                  11 |              10 |              34,1 |

Das Working Set des frisch gestarteten Servers lag in allen Läufen bei 176–179 MB. Aufbauzeit (Räume anlegen,
beitreten, verbinden): 0,1 s (1 × 4), 1,4 s (10 × 6), 3,8 s (25 × 8), 11,7 s (50 × 12), 42,2 s (75 × 12), 34,0 s
(100 × 12), 33,0 s / 39,7 s (150 × 12).

### Fehlerstufe 150 × 12

Bei 150 Räumen × 12 Spielern traten in beiden Läufen Fehler auf; die Testreihe wurde dort beendet.

- **Lauf A:** Zu Spielbeginn senden 1 800 Spieler fast gleichzeitig `player.ready`. 121 Räume scheiterten an
  `player.ready → UNAVAILABLE`, 8 an `game.start → UNAVAILABLE`, 2 Räume an einem getrennten Socket
  („socket has been disconnected“; welche Rolle betroffen war, hat diese Skriptversion nicht protokolliert). Nur
  19 Räume spielten zu Ende.
- **Lauf B** (gleiche Parameter): 31 Kommandos (`thinking.done`) blieben länger als 15 s ohne Bestätigung
  (`ACK_TIMEOUT`), 15 Räume brachen ab, 135 spielten zu Ende.

Die Fehlerbilder unterscheiden sich zwischen zwei Läufen mit gleichen Parametern – die Stufe ist überlastet, nicht
deterministisch fehlerhaft. `UNAVAILABLE` ist die Antwort des Servers, wenn eine Spielaktion außerhalb der Engine
scheitert (z. B. Zeitüberschreitung beim Warten auf eine Pool-Verbindung, `connectionTimeoutMillis` 5 s).

### Nachmessung nach der Optimierung (2026-12-04, unter paralleler Last gemessen)

**Diese Zahlen sind unter paralleler Last gemessen:** Während der Läufe liefen auf demselben Rechner Docker-Container
und Testläufe anderer Agenten (u. a. weitere PostgreSQL-Testcontainer). Die Last schwankte stark – dieselbe Stufe
50 × 12 brauchte im Aufbau einmal 5,5 s und einmal 21,4 s. Vorher- und Nachher-Läufe liefen abwechselnd in derselben
Sitzung (gleicher Port 8135, gleiche Parameter `--players 12 --rounds 2`, Stand „vorher“ = Commit `a58b562` als
Export). Die belastbare Messung auf ruhiger Maschine steht im Abschnitt „Endstand“.

| Räume × Spieler | Stand            | Kommandos (je s) | ack p50 | ack p95 | ack p99 |  ack max | Notizen p95 | Fehler | Räume fertig |
| --------------- | ---------------- | ---------------: | ------: | ------: | ------: | -------: | ----------: | -----: | -----------: |
| 50 × 12         | vorher           |     4 350 (79,6) |   555,1 | 3 584,2 | 5 140,9 |  6 334,9 |     1 211,7 |      0 |      50 / 50 |
| 50 × 12         | vorher (Profil¹) |    4 350 (105,6) |   397,0 | 2 644,5 | 3 196,9 |  3 577,0 |     1 406,7 |      0 |      50 / 50 |
| 50 × 12         | nachher, Lauf 1  |    4 350 (197,4) |   102,2 |   679,6 |   918,0 |  1 038,0 |       589,0 |      0 |      50 / 50 |
| 50 × 12         | nachher, Lauf 2² |    4 350 (138,7) |   250,0 | 1 035,5 | 1 207,8 |  1 385,4 |     1 034,5 |      0 |      50 / 50 |
| 100 × 12        | vorher           |     8 700 (89,1) | 1 188,4 | 7 312,8 | 9 065,8 | 13 959,0 |     2 671,4 |      0 |    100 / 100 |
| 100 × 12        | nachher, Lauf 1  |    8 700 (202,4) |   462,7 | 1 882,7 | 2 546,7 |  3 238,2 |     1 265,3 |      0 |    100 / 100 |
| 100 × 12        | nachher, Lauf 2² |    8 700 (146,3) |   766,9 | 2 255,8 | 2 927,7 |  3 929,1 |     1 501,9 |      0 |    100 / 100 |
| 150 × 12        | vorher           |   13 050 (138,3) | 1 296,2 | 6 779,9 | 7 870,5 |  8 923,4 |     2 658,2 |      0 |    150 / 150 |
| 150 × 12        | nachher, Lauf 1  |   13 050 (178,7) |   954,5 | 3 062,2 | 4 034,7 |  6 208,6 |     2 415,1 |      0 |    150 / 150 |
| 150 × 12        | nachher, Lauf 2² |   13 050 (204,2) |   800,3 | 3 888,1 | 5 292,0 |  7 011,1 |     2 703,6 |      0 |    150 / 150 |

¹ Mit Messhilfe (Query-Zählung, Pool-Wartezeit, CPU-Profil, siehe unten). ² Lauf 2 nach der letzten Änderung
(Engine teilt Fragen und Konfiguration); Lauf 1 ohne sie. „Kommandos je s“ ist der Durchsatz der geschlossenen
Last: Weil jeder Raum erst nach Bestätigung weitersendet, steigt er, wenn der Server schneller antwortet.

Der vorherige Stand lief in dieser Sitzung auch bei 150 × 12 fehlerfrei durch (am 2026-12-03 nicht); die Fehlerstufe
hängt also stark von der Maschinenlast ab. Nachher liefen alle Stufen fehlerfrei; bei 50 × 12 sank ack-p95 auf
0,7–1,0 s (vorher 2,6–3,6 s), bei 100 × 12 auf 1,9–2,3 s (vorher 7,3 s), bei 150 × 12 auf 3,1–3,9 s (vorher 6,8 s).

**Messhilfe:** Ein nicht eingechecktes Preload-Modul (`node --import`) zählte im Serverprozess alle Queries,
maß Pool-Wartezeit (`Pool.connect` bis Verbindung), Transaktionsdauer (`BEGIN` bis `COMMIT`), Queries je
Transaktion und Event-Loop-Verzögerung und nahm ab dem ersten Spielkommando 40 s lang ein CPU-Profil auf
(`node:inspector`). Ergebnis 50 × 12, jeweils 40 s Spielphase:

| Messgröße                                   |           vorher |                     nachher |
| ------------------------------------------- | ---------------: | --------------------------: |
| Queries gesamt                              |           33 490 |                      23 258 |
| Spiel-Transaktionen                         |            3 155 |                       2 007 |
| Queries je Transaktion p50 / p95            |            6 / 8 |                       6 / 7 |
| Abfragen, die den vollen Spielzustand lesen |  6 853 (je JSON) |    nur bei Versionswechsel³ |
| Pool-Wartezeit p50 / p95 / max (ms)         | 20,8 / 191 / 431 |         15,7 / 226 / 1 004⁴ |
| CPU-Anteil `structuredClone` (Engine)       |            4,6 % | 5,1 % (vor Engine-Änderung) |
| CPU-Anteil Socket-Ausgabe (`writev`)        |           11,7 % |                      11,9 % |
| CPU-Anteil `projectHost`                    |            1,4 % |                       2,0 % |
| Leerlauf des Event-Loops im Profil          |           31,7 % |                      34,7 % |

³ Die Sperrabfrage liefert `state` nur, wenn Spiel-ID oder Version vom Zwischenspeicher abweichen.
⁴ Der Pool ist mit 20 Verbindungen doppelt so groß und wird bei 100–150 Räumen ebenfalls voll ausgeschöpft
(aktiv p95 = 20); die Transaktionen dauerten in diesem Lauf wegen der parallel belasteten Docker-VM länger
(p50 172 ms gegenüber 43 ms vorher).

## Erkannte Engpässe

1. **Ein Node-Prozess ist ab ca. 50 × 12 ausgelastet.** Ab dieser Stufe liegt die Server-CPU im Mittel bei rund
   100 % eines Kerns, der Durchsatz bleibt bei 120–140 Kommandos/s stehen (50 × 12: 131/s, 75 × 12: 139/s,
   100 × 12: 121/s), und zusätzliche Räume verlängern nur noch die Warteschlange: ack-p95 1,9 s → 3,7 s → 6,7 s.
   Der Event-Loop ist einsträngig; weitere CPU-Kerne nutzt die Instanz dafür nicht. Laut Profil (2026-12-04) sind
   die größten Einzelposten die Socket-Ausgabe (~12 %, v. a. die vollständige Host-Projektion mit allen Fragen),
   `structuredClone` des ganzen Zustands in der Engine (~5 %), Drizzle-Query-Aufbau und JSON-Serialisierung des
   Zustands für `jsonb` (je ~2–4 %).
2. **Der DB-Pool (max. 10 Verbindungen, fest im Code) war ab 25 × 8 ausgeschöpft.** Aktive Verbindungen p95: 8
   (25 × 8), 10 (ab 50 × 12). Bei gleichzeitigen Spitzen (1 800 `player.ready` in Lauf A) warteten Anfragen länger
   als die Pool-Wartezeit von 5 s und endeten als `UNAVAILABLE`. Jedes Kommando lief in einer eigenen Transaktion
   mit 6–8 Rundreisen, auch wenn gleichzeitig elf weitere Kommandos desselben Raums in der Warteschlange standen.
   **Behoben (2026-12-04):** siehe „Umgesetzte Änderungen“; seit der zweiten Runde wartet eine Anfrage in einer
   fairen Warteschlange bis zu 15 s statt nach 5 s mit `UNAVAILABLE` zu scheitern.
3. **DB-Rundreisen pro Moderator-Kommando:** Jedes Moderator-Kommando prüfte Sitzung und Raumrechte mit zwei
   eigenen Abfragen (`resolveSession`, `hostRoom`), zusätzlich zur Spiel-Transaktion. **Behoben:** eine Abfrage.
4. **Fan-out wächst mit der Spielerzahl:** Pro Commit berechnete der Server `projectPublic` einmal je Spieler (in
   `projectPlayer`) und sendete die Ansichten einzeln. **Teilweise behoben:** `projectPublic` einmal je Broadcast;
   gesendet wird weiterhin je Spieler (das `me`-Feld unterscheidet sich).
5. **Unnötige Schreibvorgänge je Kommando:** Raumstatus bei jedem Kommando neu geschrieben, alle Antwortversuche der
   Runde bei jedem Kommando erneut per Upsert geschrieben, abgelehnte Kommandos als `game_events`-Zeile gespeichert,
   voller Spielzustand (JSON) bei jeder Sperre gelesen. **Behoben.**

Was die Zahlen **nicht** zeigen: Die synthetische Last ist stark verdichtet. Ein Moderator handelt alle ~0,3 s,
die Bedenkzeit dauert etwa 1 s statt 60 s. Ein echter Raum erzeugt um ein Vielfaches weniger Kommandos pro Sekunde.
Daraus lässt sich keine Zahl „echter gleichzeitiger Spielabende“ ableiten, und dieses Dokument nennt bewusst keine.

## Umgesetzte Änderungen (2026-12-04)

- **Bündelung je Raum** (`RoomQueue.batch`, `GameService.execute`): Kommandos, die eintreffen, während ein Raum
  noch arbeitet, laufen gemeinsam in **einer** Transaktion – eine Zeilensperre (`FOR UPDATE`), eine
  Idempotenzabfrage für alle `actionId`s, die Engine je Kommando in Eingangsreihenfolge (jedes sieht den Stand des
  vorigen, Versionsprüfung wie bisher), ein mehrzeiliges `INSERT` in `game_events`, ein `UPDATE` des Zustands, ein
  COMMIT und danach **ein** Broadcast des Endstands. Die Reihenfolge Zod → Rollenprüfung → Transaktion mit Sperre →
  Versions-/Idempotenzprüfung → COMMIT → Broadcast/Bestätigung bleibt je Kommando erhalten. Andere Aufgaben der
  Raum-Warteschlange (z. B. Notizen) schließen ein offenes Bündel, damit keine Aufgabe überholt wird. Höchstens 64
  Kommandos je Bündel. Scheitert die Transaktion, bekommen alle Kommandos des Bündels `UNAVAILABLE` und keines ist
  ausgeführt. Der `player.ready`-Burst von zwölf Spielern wird so von zwölf Transaktionen zu meist einer.
- **Zustand im Speicher:** Die Sperrabfrage liefert den JSON-Zustand nur, wenn Spiel-ID oder Version vom
  Zwischenspeicher abweichen (jede Zustandsänderung erhöht die Version; `replaceLobby` erzwingt das jetzt). Der
  Zwischenspeicher wird erst nach erfolgreichem COMMIT aktualisiert und bei Fehlern verworfen; die Datenbank bleibt
  die Quelle der Wahrheit.
- **Weniger Schreibvorgänge:** Raumstatus nur bei Änderung, Antwortversuche nur, wenn neu oder neu bewertet;
  abgelehnte Kommandos werden nicht mehr gespeichert (siehe unten).
- **Moderator-Prüfung je Kommando** mit einer Abfrage (Sitzung + Konto + Raum). Muss die Sitzung geändert werden
  (abgelaufen → löschen, `lastSeenAt` nach mehr als einer Minute auffrischen), übernimmt weiterhin
  `resolveSession`. Widerrufene Sitzungen, gesperrte Konten, fremde oder geschlossene Räume werden wie bisher sofort
  abgelehnt.
- **Projektion:** `projectPublic` einmal je Broadcast, Spieleransicht über `projectPlayerFrom` (nur `me` ist
  spielerspezifisch; Leak-Tests prüfen Gleichheit mit `projectPlayer`).
- **Engine:** `apply` kopiert `questions` und `config` nicht mehr (unveränderlich), nur den veränderlichen Teil.
- **Pool:** `DB_POOL_MAX` (Standard 20, 2–500), in README, `.env.example` und `compose.yaml`.

**Abgelehnte Kommandos:** Sie wurden bisher als `game_events`-Zeile mit `result.error` gespeichert, um auch
Fehlantworten idempotent wiederholen zu können. Sie ändern weder Zustand noch Punkte; Undo arbeitet mit dem
Undo-Stapel im Spielzustand, und das Ereignisprotokoll ist für ausgeführte Moderationsaktionen gedacht. Jetzt merkt
sich der Prozess ihr Ergebnis begrenzt im Speicher (20 000 Einträge); eine Wiederholung mit derselben `actionId`
bekommt weiterhin dieselbe Antwort. Nach einem Neustart wird ein früher abgelehntes Kommando neu bewertet – wie ein
neues Kommando, also ohne Konsistenzrisiko (Moderator-Kommandos tragen `expectedVersion`).

## Zweite Runde (2026-12-04)

Ausgangspunkt war Commit `7e2e2c7` (Stand nach der ersten Runde), Ziel: 100 × 12 mit ack-p95 unter 1 s, 150 × 12
deutlich besser als 3,1–3,9 s und fehlerfrei.

### Änderungen

- **Fragenkatalog der Regie nur bei Änderung** (`game:catalog`): Regie-Zustände (`projectHostState`) enthalten die
  Fragen mit Lösungen nicht mehr, sondern `catalogKey`; der Katalog geht vor dem ersten Zustand und danach nur bei
  Änderung (neues Spiel, gemischter Start, neues Fragenset) an `host:<roomId>`. Web-Client und Last-/E2E-Client setzen
  `questions` wieder ein; die Host-Seiten sehen unverändert `HostView`. Die Broadcast-Projektion kopiert den Zustand
  nicht mehr (`structuredClone` entfällt; `projectHost` mit Kopie bleibt für REST).
- **Eine Nachricht je Commit und Empfänger:** Ereignisse stecken in `game:state` (`events`), `game:events` entfällt.
- **Serialisierung einmal je Rolle:** Alle Spieler eines Raums bekommen dieselbe Ansicht (`PlayersView` = öffentliche
  Sicht + `answeringPlayerId` + `notesEditable`), gesendet an `players:<roomId>` und damit einmal kodiert statt
  zwölfmal. `me` bildet der Client daraus und aus `playerId` im ersten Zustand nach dem Verbinden (gleich
  `projectPlayer`, per Test geprüft). Protokoll: [websocket-events.md](websocket-events.md).
- **Notizen mit einer Pool-Ausleihe:** Speichern ist eine Anweisung (`INSERT … SELECT … FOR SHARE`), die nur schreibt,
  wenn das Spiel noch die Version des Zwischenstands hat; sonst entscheidet wie bisher die Raum-Warteschlange (in
  einer Transaktion). Notizen laufen dadurch nicht mehr durch die Raum-Warteschlange und unterbrechen das Bündeln der
  Kommandos nicht; gleichzeitige Speichervorgänge mehrerer Spieler eines Raums gehen in eine Anweisung. Lesen der
  eigenen Liste: eine Abfrage statt zwei.
- **Faire Warteschlange vor dem Pool** (`FairGate`): höchstens `DB_POOL_MAX` gleichzeitige Ausleihen, Warten in
  Ankunftsreihenfolge bis zu 15 s Gesamtzeit; das 5-s-Limit von `pg` gilt nur noch für den Aufbau neuer Verbindungen.
- **Engine:** `apply` kopiert die (unveränderlichen) Einträge des Undo-Stapels nicht mehr bei jedem Kommando.

### Messung

**Unter paralleler Last gemessen:** Auf dem Rechner liefen währenddessen Tests und Stacks eines anderen Agenten
(u. a. Playwright und weitere PostgreSQL-Container). Zwei Läufe derselben Stufe streuten deshalb stark (z. B. 50 × 12
„vorher“: ack-p95 0,53 s in einem Lauf, 6,3 s in einem anderen bei nur 42 % Server-CPU). Die Tabelle zeigt die letzte
Messreihe, in der „vorher“ (Export von `7e2e2c7`) und „nachher“ (Export von `c18f91c`) **abwechselnd** liefen, gleiche
Parameter `--players 12 --rounds 2`, Port 8145. Alle Läufe beider Reihen endeten ohne Fehler, alle Räume spielten zu
Ende.

| Räume × Spieler | Stand           | Kommandos je s | ack p50 | ack p95 | ack p99 | ack max | Notizen p95 | Server-CPU | PG-CPU | Fehler |
| --------------- | --------------- | -------------: | ------: | ------: | ------: | ------: | ----------: | ---------: | -----: | -----: |
| 50 × 12         | vorher          |          203,8 |    88,6 |   527,5 |   692,4 |   812,9 |       488,9 |       90 % |   88 % |      0 |
| 50 × 12         | nachher         |          236,1 |    34,1 |   352,4 |   432,2 |   545,6 |       403,3 |       73 % |   93 % |      0 |
| 100 × 12        | vorher, Lauf 1  |          179,9 |   417,5 | 1 824,3 | 2 472,2 | 5 597,0 |     2 836,4 |       79 % |   80 % |      0 |
| 100 × 12        | vorher, Lauf 2  |          242,3 |   294,4 | 1 509,0 | 2 090,6 | 2 632,0 |     1 633,8 |       96 % |   87 % |      0 |
| 100 × 12        | nachher, Lauf 1 |          277,1 |   209,0 |   884,0 | 2 367,7 | 2 601,4 |     1 131,1 |       87 % |  127 % |      0 |
| 100 × 12        | nachher, Lauf 2 |          374,2 |   123,1 |   661,7 |   958,6 | 1 297,2 |       882,4 |      100 % |  132 % |      0 |
| 150 × 12        | vorher          |          265,9 |   594,3 | 2 006,7 | 2 556,4 | 3 130,4 |     1 357,7 |      105 % |   99 % |      0 |
| 150 × 12        | nachher         |          393,1 |   295,0 |   800,7 | 1 478,0 | 2 185,7 |     1 419,3 |      105 % |  132 % |      0 |

Latenzen in Millisekunden, CPU in Prozent eines Kerns (Mittel der Spielphase). Ein weiterer, profilierter
Nachher-Lauf 100 × 12 ergab ack-p95 618 ms bei 351 Kommandos/s. Aus der vorherigen Messreihe derselben Sitzung (vor
dem Bündeln der Notizen, ebenfalls unter Parallellast): 150 × 12 nachher 1,35 s gegenüber 3,28 s vorher.

Ergebnis: 100 × 12 lag nachher in allen drei Läufen der letzten Reihe unter 1 s ack-p95 (0,62–0,88 s), 150 × 12 bei
0,80 s statt 2,0 s (Runde 1: 3,1–3,9 s), fehlerfrei. Der Durchsatz der geschlossenen Last stieg um 30–50 %. Der
Engpass verschiebt sich zur Datenbank: PostgreSQL braucht bei höherem Durchsatz rund 1,3 Kerne.

**Messhilfe** wie in Runde 1 (nicht eingecheckt, `node --import`; zusätzlich Protokoll langsamer Anweisungen > 500 ms).
100 × 12, je Kommando bzw. Anteil am CPU-Profil:

| Messgröße                                |                  vorher |                        nachher |
| ---------------------------------------- | ----------------------: | -----------------------------: |
| Queries je Kommando                      |                     6,1 |                            3,6 |
| Notiz-Anweisungen je gespeicherter Notiz | 2 (zwei Pool-Ausleihen) | ≤ 1 (eine Ausleihe, gebündelt) |
| Pool-Wartezeit p50 / p95 / max (ms)      |          26 / 139 / 315 |               0,02 / 1,0 / 104 |
| Anteil Broadcast (`#broadcast`) an CPU   |                  17,2 % |                          6,9 % |
| Anteil `projectHost`                     |                   5,6 % |                       entfällt |
| Anteil Engine `apply`                    |                   4,9 % |                          2,2 % |
| Anweisungen > 500 ms                     |           nicht erfasst |                              0 |

Größter verbleibender Posten im Server ist die Socket-Ausgabe (`writev`, ~14 % self): eine Nachricht je Empfänger
und Commit lässt sich ohne Zusammenfassen mehrerer Commits nicht weiter senken.

## Empfehlungen

- Die Standardgrenzen `MAX_ROOMS=50` und `MAX_PLAYERS_PER_ROOM=12` beibehalten. Im Endstand blieben bis 25 × 8 alle
  Bestätigungen unter 150 ms, 50 × 12 lag bei 275 ms p95 – viel Reserve für die Standardgrenzen. Grenzen
  nur nach einem eigenen Lasttest auf der Zielhardware anheben.
- Auf kleinen Servern zählt vor allem die Leistung **eines** CPU-Kerns für Node; PostgreSQL braucht zusätzlich etwa
  einen Kern unter Volllast. Speicher war kein Engpass (Endstand: Server max. 428 MB, PostgreSQL max.
  199 MB bei 150 × 12).
- `DB_POOL_MAX` nur zusammen mit `max_connections` von PostgreSQL anheben; mehr Verbindungen helfen nur, solange
  PostgreSQL CPU frei hat.
- Die offenen Ansatzpunkte der ersten Runde (Host-Projektion mit allen Fragen, zwei Pool-Ausleihen je Notiz,
  `UNAVAILABLE` nach 5 s Pool-Wartezeit) sind in der zweiten Runde umgesetzt, siehe „Zweite Runde“.

## Backup-Test

Backup → Datenänderung → Restore wurde am 2026-12-03 gegen den Compose-Stack (`compose.yaml`) mit den Skripten aus
`scripts/ops/` durchgeführt, wie in [operations.md](operations.md) beschrieben.

Rahmen:

- Windows 11 mit Git Bash 5 (Skripte per `bash scripts/ops/…`), Docker Desktop 29.7.2.
- Image: das vorhandene `listrix:local` (gebaut 2026-12-03 20:57 UTC), umbenannt in `listrix:drill-ad18`, gestartet
  mit `--no-build`.
- Eigenes Compose-Projekt `COMPOSE_PROJECT_NAME=listrix-drill-ad18`, damit kein anderer Stack namens `listrix`
  berührt wird. `.env` aus `.env.example` mit zwei per `openssl rand -hex 32` erzeugten Passwörtern,
  `LISTRIX_PUBLIC_ORIGIN=http://localhost:8096`, `LISTRIX_PORT=8096`, `LISTRIX_BIND=127.0.0.1`.
- `MSYS_NO_PATHCONV=1`, weil Git Bash sonst Container-Pfade wie `/data/setup-token.txt` in Windows-Pfade umschreibt.

### Ablauf und echte Ausgaben

1. Stack starten, ersten Administrator `drilladmin` über `/api/setup` anlegen (Setup-Token aus
   `docker compose exec -T listrix-app cat /data/setup-token.txt`). Ausgangszustand:

   ```text
    users | usernames  | question_sets | rooms
   -------+------------+---------------+-------
        1 | drilladmin |             5 |     0
   ```

2. Backup:

   ```text
   $ bash scripts/ops/backup.sh
   Sichere Datenbank nach ./backups/listrix-20261203T222222Z.dump …
   Backup fertig (121246 Bytes).
   ./backups/listrix-20261203T222222Z.dump
   ```

3. Probe-Restore in eine Wegwerf-Datenbank:

   ```text
   $ bash scripts/ops/verify-backup.sh backups/listrix-20261203T222222Z.dump
   Probe-Restore in Wegwerf-Datenbank listrix_verify_20261203222230_11799 …
   Zeilen je Tabelle:
   drizzle.__drizzle_migrations | 1
   listrix.answer_aliases | 310
   listrix.answers | 450
   listrix.question_set_versions | 5
   listrix.question_sets | 5
   listrix.questions | 59
   listrix.users | 1
   …(alle übrigen Tabellen 0 bzw. 1)
   Backup OK: backups/listrix-20261203T222222Z.dump
   ```

4. Daten nach dem Backup verändern (simulierter Fehler) – als `listrix_owner` per `psql`:

   ```text
   UPDATE 1      -- users: username → nach_backup_geaendert
   DELETE 310    -- answer_aliases
   DELETE 450    -- answers
         usernames       | answers | answer_aliases
   -----------------------+---------+----------------
    nach_backup_geaendert |       0 |              0
   ```

5. Schutzmechanismen (jeweils Exit-Code 1, Datenbank unverändert):

   ```text
   $ bash scripts/ops/restore.sh backups/listrix-20261203T222222Z.dump --confirm produktion
   Fehler: Bestätigung "produktion" passt nicht zur Zieldatenbank "listrix" – abgebrochen.
   $ bash scripts/ops/restore.sh backups/listrix-20261203T222222Z.dump </dev/null
   Fehler: Keine Bestätigung: ohne Terminal ist --confirm listrix erforderlich.
   $ bash scripts/ops/restore.sh backups/tampered/listrix-20261203T222222Z.dump --confirm listrix   # 1 Byte angehängt
   Fehler: Prüfsumme stimmt nicht: backups/tampered/listrix-20261203T222222Z.dump ist beschädigt oder verändert.
   ```

6. Wiederherstellung (Dauer 48,5 s einschließlich Sicherheitsbackup, Migration und App-Neustart):

   ```text
   $ bash scripts/ops/restore.sh backups/listrix-20261203T222222Z.dump --confirm listrix
   Wiederherstellung von backups/listrix-20261203T222222Z.dump
   Ziel: Datenbank "listrix" (Compose-Projekt im aktuellen Verzeichnis: agent-ad184e77646a0f42d)
   ALLE aktuellen Daten dieser Datenbank werden ersetzt.
   Sicherheitsbackup des aktuellen Zustands …
   Sichere Datenbank nach ./backups/pre-restore/listrix-20261203T222322Z.dump …
   Backup fertig (91957 Bytes).
   Stoppe listrix-app …
   Lege Datenbank "listrix" neu an …
   Spiele Backup ein …
   Migrationen auf aktuellen Stand …
   Starte listrix-app …
   Wiederherstellung abgeschlossen.
   ```

   (Statuszeilen von `docker compose` gekürzt.)

7. Kontrolle: `/api/ready` → `{"status":"ready"}`; Zeilenzahlen wieder wie vor dem Backup (`answers` 450,
   `answer_aliases` 310, `question_sets` 5, Benutzer `drilladmin`); Anmeldung `POST /api/auth/login` mit dem
   ursprünglichen Passwort → HTTP 200; `GET /api/question-sets?status=published` → 5 Sets.
8. Aufräumen: `docker compose down -v` (Container, Netze und beide Volumes entfernt), `.env` und `backups/` gelöscht,
   Image-Tag `listrix:drill-ad18` entfernt.

**Ergebnis:** Backup, Probe-Restore, Schutz vor falscher Bestätigung und vor beschädigten Dateien sowie die
Wiederherstellung funktionierten wie dokumentiert.

Beobachtungen:

- Unter Windows (NTFS) hatten die Backup-Dateien trotz `umask 077` die Rechte `-rw-r--r--`; die Zusage „Rechte 0600“
  gilt nur auf Linux-Dateisystemen.
- Die Meldung „Compose-Projekt im aktuellen Verzeichnis: …“ von `restore.sh` zeigt den Verzeichnisnamen, nicht den
  tatsächlichen Projektnamen (hier `listrix-drill-ad18`; ohne Überschreibung `listrix` aus `compose.yaml`).
