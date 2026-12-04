# Betrieb von Listrix

Listrix läuft als Docker-Compose-Stack unter Linux (amd64 und arm64). Diese Anleitung beschreibt Installation,
Konfiguration, Updates, Backup und Wiederherstellung, den Betrieb hinter einem Reverse Proxy und die
Sicherheitsannahmen.

## Überblick

| Dienst            | Image                                       | Aufgabe                                                                                    |
| ----------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `listrix-app`     | `listrix:local` (aus `docker/Dockerfile`)   | Web-Oberfläche, API und WebSockets auf Port 8080; läuft nur mit dem Runtime-DB-Benutzer    |
| `listrix-db`      | offizielles `postgres:19.0-alpine` (Digest) | Datenbank; **kein Host-Port**, nur im internen Netz `backend` erreichbar                   |
| `listrix-migrate` | wie `listrix-app`                           | läuft vor jedem App-Start einmal: Migrationen mit Owner-Rechten, danach Rechte für die App |

Volumes: `listrix-db-data` (Datenbank) und `listrix-data` (Setup-Token-Datei). Netze: `backend` (`internal: true`,
kein Weg nach außen) und `frontend` (nur die App, für den veröffentlichten Port).

Datenbank-Benutzer:

- `postgres` – Bootstrap-Superuser des offiziellen Images (Passwort `LISTRIX_DB_SUPERUSER_PASSWORD`). Nur für die
  Initialisierung des Volumes und die Betriebsskripte im Container (Backup, Restore, Probe-Restore); weder App noch
  Migration verwenden ihn.
- `listrix_owner` – Eigentümer der Datenbank `listrix`, **kein Superuser** (`NOSUPERUSER NOCREATEDB NOCREATEROLE`).
  Nur `listrix-migrate` verwendet ihn; Restore legt alle Objekte wieder als `listrix_owner` an.
- `listrix_app` – Runtime-Benutzer der App: nur `SELECT/INSERT/UPDATE/DELETE` im Schema `listrix`, kein DDL, keine
  Verbindung zu anderen Datenbanken.

`listrix_owner` und `listrix_app` legt `docker/postgres-init/10-roles.sh` beim ersten Start des Volumes an.

## Installation

Voraussetzungen: Linux-Host mit Docker Engine ≥ 24 und Docker Compose ≥ 2.24, `openssl`, `git`. Etwa 1 GB RAM frei.

```sh
git clone <repository-url> listrix && cd listrix
cp .env.example .env && chmod 600 .env
# Geheimnisse erzeugen (nur Hex-Zeichen – sie stehen später in Datenbank-URLs):
sed -i "s/^LISTRIX_DB_SUPERUSER_PASSWORD=$/LISTRIX_DB_SUPERUSER_PASSWORD=$(openssl rand -hex 32)/" .env
sed -i "s/^LISTRIX_DB_OWNER_PASSWORD=$/LISTRIX_DB_OWNER_PASSWORD=$(openssl rand -hex 32)/" .env
sed -i "s/^LISTRIX_DB_APP_PASSWORD=$/LISTRIX_DB_APP_PASSWORD=$(openssl rand -hex 32)/" .env
# Adresse eintragen, unter der Browser Listrix aufrufen, z. B. http://192.168.1.20:8080
"${EDITOR:-nano}" .env
docker compose up -d --build
```

Ohne gesetzte Geheimnisse bricht `docker compose` mit einer Meldung wie
`required variable LISTRIX_DB_OWNER_PASSWORD is missing a value` ab – es gibt absichtlich keine Standardpasswörter.

Kontrolle:

```sh
docker compose ps                       # listrix-app und listrix-db: healthy, listrix-migrate: exited (0)
curl -fsS http://localhost:8080/api/ready   # {"status":"ready"}
```

### Erster Administrator

Solange kein Administrator existiert, erzeugt die App bei jedem Start ein Setup-Token (60 Minuten gültig):

```sh
docker compose logs listrix-app | grep Setup-Token
docker compose exec listrix-app cat /data/setup-token.txt
```

Damit unter `<PUBLIC_ORIGIN>/setup` den ersten Administrator anlegen. Alternativ direkt per CLI (Passwort wird ohne
Echo abgefragt):

```sh
docker compose exec listrix-app node src/cli.ts create-admin --username admin
docker compose exec listrix-app node src/cli.ts reset-password --username admin   # beendet alle Sitzungen
docker compose exec listrix-app node src/cli.ts setup-token                       # neues Setup-Token
```

## Konfiguration

Compose liest `.env` nur zur Variablenersetzung; jeder Dienst bekommt ausschließlich die Werte, die er braucht
(die App sieht z. B. nie das Owner-Passwort).

### Variablen in `.env`

| Variable                        | Pflicht | Standard        | Bedeutung                                                                                                                                       |
| ------------------------------- | ------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `LISTRIX_DB_SUPERUSER_PASSWORD` | ja      | –               | Passwort des Bootstrap-Superusers `postgres` (nur im DB-Container verwendet). Hex, ≥ 32 Zeichen. Wird beim ersten Start ins Volume geschrieben. |
| `LISTRIX_DB_OWNER_PASSWORD`     | ja      | –               | Passwort von `listrix_owner` (Eigentümer, kein Superuser; Migrationen). Hex, ≥ 32 Zeichen. Wird beim ersten Start ins Volume geschrieben.       |
| `LISTRIX_DB_APP_PASSWORD`       | ja      | –               | Passwort von `listrix_app`. Hex, ≥ 32 Zeichen. Wird beim ersten Start ins Volume geschrieben.                                                   |
| `LISTRIX_PUBLIC_ORIGIN`         | ja      | –               | Wird zu `PUBLIC_ORIGIN` (siehe unten).                                                                                                          |
| `LISTRIX_PORT`                  | nein    | `8080`          | Host-Port der App.                                                                                                                              |
| `LISTRIX_BIND`                  | nein    | `0.0.0.0`       | Bind-Adresse auf dem Host. Hinter einem Reverse Proxy auf demselben Host: `127.0.0.1`.                                                          |
| `LISTRIX_IMAGE`                 | nein    | `listrix:local` | Image-Name, z. B. `ghcr.io/<owner>/listrix:0.1.0` statt lokalem Build.                                                                          |
| `LISTRIX_APP_MEMORY_LIMIT`      | nein    | `512m`          | Speicherlimit der App.                                                                                                                          |
| `LISTRIX_DB_MEMORY_LIMIT`       | nein    | `1g`            | Speicherlimit der Datenbank.                                                                                                                    |

### Variablen der App (`apps/server/src/config.ts`)

Alle außer den mit „Image“ markierten lassen sich in `.env` setzen und werden durch `compose.yaml` durchgereicht.
Ungültige Werte verhindern den Start; die Fehlermeldung nennt nur den Variablennamen, nie den Wert.

| Variable                 | Standard                             | Bedeutung                                                                                                                                                                   |
| ------------------------ | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PUBLIC_ORIGIN`          | – (Pflicht)                          | Origin ohne Pfad, unter der Browser Listrix erreichen (`https://quiz.example.org`). Grundlage der Origin-/CSRF- und WebSocket-Prüfung. `https://` aktiviert Secure-Cookies. |
| `DATABASE_URL`           | – (Pflicht, von Compose)             | Runtime-Verbindung (`listrix_app`). In Compose aus `LISTRIX_DB_APP_PASSWORD` gebildet.                                                                                      |
| `MIGRATION_DATABASE_URL` | – (nur `listrix-migrate`)            | Owner-Verbindung für Migrationen.                                                                                                                                           |
| `DB_RUNTIME_ROLE`        | `listrix_app`                        | Rolle, der die Migration DML-Rechte gibt. In Compose fest.                                                                                                                  |
| `PORT`                   | `8080` (Image)                       | Port im Container. Den Host-Port über `LISTRIX_PORT` ändern.                                                                                                                |
| `HOST`                   | `0.0.0.0` (Image)                    | Bind-Adresse im Container.                                                                                                                                                  |
| `TRUST_PROXY`            | `false`                              | Proxy-Header (`X-Forwarded-*`) auswerten: `false`, Anzahl Hops (`1`) oder kommagetrennte IPs/CIDRs. Nur setzen, wenn wirklich ein Proxy davor steht.                        |
| `LOG_LEVEL`              | `info`                               | `fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent`. Cookies, Tokens, Passwörter und PINs werden geschwärzt.                                                       |
| `DATA_DIR`               | `/data` (Image)                      | Ablage der Setup-Token-Datei (Volume `listrix-data`).                                                                                                                       |
| `WEB_DIST_DIR`           | `/app/apps/web/dist` (Image)         | Gebautes Frontend.                                                                                                                                                          |
| `CONTENT_DIR`            | `/app/content/question-sets` (Image) | Mitgelieferte Fragensets.                                                                                                                                                   |
| `SEED_CONTENT`           | `true`                               | Mitgelieferte Fragensets beim Start importieren (vorhandene werden nicht dupliziert, gelöschte nicht erneut angelegt).                                                      |
| `SESSION_IDLE_HOURS`     | `12`                                 | Moderator-/Admin-Sitzung endet nach so vielen Stunden Inaktivität (1–720).                                                                                                  |
| `SESSION_ABSOLUTE_DAYS`  | `14`                                 | Maximale Sitzungsdauer in Tagen (1–365).                                                                                                                                    |
| `NOTES_RETENTION_HOURS`  | `1`                                  | Private Spielernotizen werden so viele Stunden nach Spielende gelöscht (0 = sofort).                                                                                        |
| `HISTORY_RETENTION_DAYS` | `365`                                | Abgeschlossene Spielergebnisse werden danach gelöscht (1–3650).                                                                                                             |
| `EVENTS_RETENTION_DAYS`  | `30`                                 | Spiel-Ereignisprotokolle und geschlossene Räume samt Spieldaten werden danach gelöscht (1–3650).                                                                            |
| `MAX_ROOMS`              | `50`                                 | Höchstzahl gleichzeitig offener Räume.                                                                                                                                      |
| `MAX_PLAYERS_PER_ROOM`   | `12`                                 | Höchstzahl Spieler je Raum (2–64).                                                                                                                                          |
| `AUTHOR_NAME`            | leer                                 | Betreiberangabe, wird über `/api/instance` an die Oberfläche geliefert.                                                                                                     |
| `AUTHOR_URL`             | leer                                 | Link zur Betreiberangabe.                                                                                                                                                   |
| `REPOSITORY_URL`         | leer                                 | Link zum Quellcode.                                                                                                                                                         |

Die Aufbewahrung (`*_RETENTION_*`) erledigt die App selbst in regelmäßigen Abständen; ein externer Cronjob ist nicht
nötig.

### Datenbankpasswörter ändern

Die Passwörter werden nur beim allerersten Start in das Volume übernommen. Später:

```sh
docker compose exec listrix-db psql -U postgres -d listrix \
  -c "ALTER ROLE listrix_app PASSWORD '<neues-hex-passwort>'"   # bzw. listrix_owner oder postgres
# danach denselben Wert in .env eintragen und neu starten:
docker compose up -d
```

### Volumes aus Versionen vor der Superuser-Trennung

Bis einschließlich 0.1.0 war `listrix_owner` der Bootstrap-Superuser des Containers (`POSTGRES_USER`). PostgreSQL
erlaubt nicht, dem Bootstrap-Superuser das Superuser-Recht zu entziehen, und Init-Skripte laufen nur bei leerem Volume.
Solche Installationen ziehen deshalb einmalig per Backup in ein neues Volume um:

```sh
scripts/ops/backup.sh                      # VOR dem Update, mit dem alten Stand sichern
git pull                                   # bzw. neuen Release-Tag auschecken
# LISTRIX_DB_SUPERUSER_PASSWORD in .env eintragen (openssl rand -hex 32), dann:
docker compose down
docker volume rm listrix_listrix-db-data   # Compose-Projekt „listrix“; prüfen mit: docker volume ls
docker compose up -d --build --wait        # neues Volume: postgres, listrix_owner (kein Superuser), listrix_app
scripts/ops/restore.sh backups/<datei>.dump --confirm listrix --no-safety-backup
```

Danach gibt
`docker compose exec listrix-db psql -U postgres -d listrix -Atc "SELECT rolsuper FROM pg_roles WHERE rolname = 'listrix_owner'"`
`f` aus.

## Update

```sh
scripts/ops/backup.sh                  # immer zuerst sichern
git pull                               # bzw. neuen Release-Tag auschecken
docker compose up -d --build           # baut neu, migriert (listrix-migrate), startet die App neu
docker compose ps && curl -fsS http://localhost:8080/api/ready
```

Migrationen laufen automatisch und idempotent vor jedem App-Start. Schlägt eine Migration fehl, startet die App nicht
(`docker compose logs listrix-migrate`); die alte Datenbank bleibt unverändert, weil jede Migration in einer
Transaktion läuft. Zurück zur alten Version: alten Stand auschecken und das Backup von vorher einspielen.

Statt lokal zu bauen kann ein Release-Image verwendet werden: `LISTRIX_IMAGE=ghcr.io/<owner>/listrix:<version>` in
`.env`, dann `docker compose pull listrix-app && docker compose up -d --no-build`.

### Image-Versionen

Node (`docker/Dockerfile`, `ARG NODE_IMAGE`) und PostgreSQL (`compose.yaml`) sind mit Version **und** Digest
fixiert. Aktualisieren: neuen Tag wählen, Digest ermitteln (`docker buildx imagetools inspect node:26.x.y-alpine3.24`)
und beide Stellen anpassen. Patch-Versionen (z. B. 19.0 → 19.1) sind ohne Weiteres möglich; Major-Versionen von
PostgreSQL brauchen das folgende Verfahren.

### PostgreSQL-Major-Upgrade (z. B. 19 → 20)

Das Datenverzeichnis ist nicht zwischen Major-Versionen kompatibel. Verfahren per Dump und Restore:

```sh
scripts/ops/backup.sh                          # 1. Backup mit der alten Version
scripts/ops/verify-backup.sh backups/<datei>    # 2. Backup prüfen
docker compose down                            # 3. Stack stoppen (Volumes bleiben)
docker volume rm listrix_listrix-db-data       # 4. altes Datenverzeichnis entfernen (Backup liegt vor!)
#                                                5. Image in compose.yaml auf die neue Version + Digest setzen
docker compose up -d listrix-db                # 6. leere DB mit neuer Version, Init legt listrix_app an
scripts/ops/restore.sh backups/<datei>         # 7. Backup einspielen (migriert und startet die App)
```

## Backup und Wiederherstellung

Alle Skripte im Verzeichnis mit `compose.yaml` ausführen. Sie sprechen die Datenbank über
`docker compose exec -T listrix-db` an – es wird kein DB-Port geöffnet.

| Skript                         | Wirkung                                                                                                  |
| ------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `scripts/ops/backup.sh`        | `pg_dump --format=custom` → `backups/listrix-<UTC>.dump` + `.sha256`, Archivprüfung, Rotation            |
| `scripts/ops/verify-backup.sh` | Probe-Restore in eine Wegwerf-Datenbank, Zeilenzahlen je Tabelle, Wegwerf-DB wird gelöscht               |
| `scripts/ops/restore.sh`       | ersetzt die Datenbank durch ein Backup (destruktiv, mit Bestätigung und automatischem Sicherheitsbackup) |
| `scripts/ops/backup.ps1`       | wie `backup.sh` für Windows/PowerShell (binärsicher per `docker compose cp`)                             |
| `scripts/ops/restore.ps1`      | wie `restore.sh` für Windows/PowerShell (`-ConfirmDatabase listrix`)                                     |

Umgebungsvariablen: `BACKUP_DIR` (Standard `./backups`), `BACKUP_KEEP` (Anzahl behaltener Backups, Standard 14).

### Backup erstellen und aufbewahren

```sh
scripts/ops/backup.sh
BACKUP_DIR=/srv/backups/listrix BACKUP_KEEP=30 scripts/ops/backup.sh
```

Automatisch, z. B. täglich um 03:15 per Cron des Hosts:

```cron
15 3 * * * cd /opt/listrix && BACKUP_DIR=/srv/backups/listrix scripts/ops/backup.sh >>/var/log/listrix-backup.log 2>&1
```

Sichere Aufbewahrung:

- Backups enthalten alle Daten inklusive Passwort-Hashes und Sitzungs-Hashes. Die Skripte legen sie mit Rechten
  `0600` an (`umask 077`); das Verzeichnis nur für root bzw. den Betreiber lesbar halten.
- Mindestens eine Kopie auf einem anderen Gerät bzw. außer Haus aufbewahren (z. B. `rsync`/`restic` auf ein NAS) –
  ein Backup auf demselben Datenträger schützt nicht vor dessen Ausfall.
- Die `.sha256`-Datei mitkopieren; `restore.sh` und `verify-backup.sh` prüfen sie.
- `.env` (Passwörter) gehört **nicht** ins selbe Backup-Ziel wie die Dumps, aber in eine sichere Ablage (Passwort-Manager).

### Wiederherstellungs-Drill (regelmäßig, z. B. monatlich)

Ein Backup gilt erst als zuverlässig, wenn es sich einspielen lässt:

```sh
scripts/ops/verify-backup.sh backups/listrix-<UTC>.dump
```

Das Skript prüft Prüfsumme und Archiv, spielt das Backup in eine Wegwerf-Datenbank im DB-Container ein, gibt die
Zeilenzahl jeder Tabelle aus (Plausibilität: `listrix.users` ≥ 1, `listrix.question_sets` ≥ 5) und löscht die
Wegwerf-Datenbank. Die produktive Datenbank bleibt unberührt. Ausgabe endet mit `Backup OK: <datei>`.

### Instanz wiederherstellen

```sh
scripts/ops/restore.sh backups/listrix-<UTC>.dump
# fragt nach dem Datenbanknamen (listrix); nicht interaktiv: --confirm listrix
```

Ablauf und Schutzmechanismen:

1. Prüfsumme (`.sha256`) und Archivstruktur werden geprüft, **bevor** etwas verändert wird.
2. Ohne korrekt eingetippten Datenbanknamen (bzw. `--confirm <name>`) bricht das Skript ab; in Skripten ohne Terminal
   ist `--confirm` Pflicht.
3. Der aktuelle Zustand wird automatisch nach `backups/pre-restore/` gesichert (abschaltbar mit `--no-safety-backup`).
4. `listrix-app` wird gestoppt, die Datenbank gelöscht und neu angelegt, das Backup in **einer** Transaktion
   eingespielt (`--exit-on-error --single-transaction`).
5. `listrix-migrate` hebt ein älteres Backup auf den aktuellen Schemastand und setzt die Rechte, dann startet die App.

Schlägt Schritt 4 fehl, ist die Datenbank leer; das Sicherheitsbackup aus Schritt 3 lässt sich mit demselben Skript
einspielen.

### Nach Datenbankverlust (Volume defekt oder gelöscht)

```sh
docker compose down
docker volume rm listrix_listrix-db-data      # falls noch ein defektes Volume existiert
docker compose up -d listrix-db               # neue, leere DB mit denselben Passwörtern aus .env
scripts/ops/restore.sh /pfad/zum/letzten/backup.dump --no-safety-backup
```

### Umzug auf einen anderen Server

1. Alter Server: `scripts/ops/backup.sh`, dann Dump, `.sha256` und `.env` sicher übertragen (z. B. `scp`).
2. Neuer Server: Repository auschecken, `.env` übernehmen (bei geänderter Adresse `LISTRIX_PUBLIC_ORIGIN` anpassen),
   `docker compose up -d listrix-db`, dann `scripts/ops/restore.sh <dump> --no-safety-backup`.
3. `curl -fsS http://localhost:8080/api/ready`, anmelden, Fragensets prüfen; alten Server erst danach abschalten.

## Netzwerk und Reverse Proxy

### Nur im LAN

Standard: Port 8080 auf allen Interfaces, `LISTRIX_PUBLIC_ORIGIN=http://<lan-ip>:8080`. Die Adresse muss genau der im
Browser verwendeten entsprechen (sonst lehnt die Origin-Prüfung Anfragen und WebSockets ab). Ohne HTTPS sind Cookies
nicht `Secure` – vertretbar nur in einem vertrauenswürdigen Heimnetz.

### Öffentlich erreichbar: HTTPS ist Pflicht

Für jede aus dem Internet erreichbare Installation ist HTTPS über einen Reverse Proxy zwingend. Einstellungen:

```dotenv
LISTRIX_PUBLIC_ORIGIN=https://quiz.example.org   # aktiviert Secure-Cookies
LISTRIX_BIND=127.0.0.1                           # App nur für den Proxy auf demselben Host erreichbar
TRUST_PROXY=1                                    # genau ein Proxy-Hop davor; oder dessen IP, z. B. 172.18.0.1
```

`TRUST_PROXY` nie pauschal setzen, wenn kein Proxy davor steht: Sonst kann jeder Client per `X-Forwarded-For` eine
beliebige IP vortäuschen und Rate-Limits umgehen. Der Proxy muss eingehende `X-Forwarded-*`-Header überschreiben,
nicht anhängen (die Beispiele unten tun das). WebSockets (`/socket.io/`) müssen durchgereicht werden.

**Caddy** (holt Zertifikate automatisch):

```caddyfile
quiz.example.org {
    encode zstd gzip
    reverse_proxy 127.0.0.1:8080
}
```

Caddy setzt `X-Forwarded-For/Proto/Host` selbst und reicht WebSockets automatisch durch.

**Nginx:**

```nginx
map $http_upgrade $connection_upgrade { default upgrade; '' close; }

server {
    listen 443 ssl;
    http2 on;
    server_name quiz.example.org;
    ssl_certificate     /etc/letsencrypt/live/quiz.example.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/quiz.example.org/privkey.pem;
    client_max_body_size 2m;   # App-Limit: 1 MiB je Anfrage

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Forwarded-For   $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade           $http_upgrade;
        proxy_set_header Connection        $connection_upgrade;
        proxy_read_timeout 1h;   # lange WebSocket-Verbindungen
    }
}
server { listen 80; server_name quiz.example.org; return 301 https://$host$request_uri; }
```

**Traefik** (Labels in einer `compose.override.yaml`, Traefik im selben Docker-Netz `frontend`):

```yaml
services:
  listrix-app:
    ports: !reset []
    labels:
      - traefik.enable=true
      - traefik.http.routers.listrix.rule=Host(`quiz.example.org`)
      - traefik.http.routers.listrix.entrypoints=websecure
      - traefik.http.routers.listrix.tls.certresolver=letsencrypt
      - traefik.http.services.listrix.loadbalancer.server.port=8080
```

Dazu `TRUST_PROXY=<IP-Bereich des frontend-Netzes>`, z. B. `172.18.0.0/16` (`docker network inspect listrix_frontend`).
Traefik leitet WebSockets ohne Zusatzkonfiguration weiter.

**Nginx Proxy Manager:** Proxy-Host anlegen mit Forward-Hostname/IP des Docker-Hosts und Port 8080, „Websockets
Support“ einschalten, SSL-Zertifikat anfordern und „Force SSL“ aktivieren. `TRUST_PROXY` auf die IP des NPM-Containers
bzw. `1` setzen.

## Sicherheit

Umgesetzt:

- Keine Standardpasswörter; Compose startet ohne gesetzte Geheimnisse nicht. Im Image, im Repository und im
  Frontend-Bundle liegen keine Zugangsdaten. Fehlermeldungen der Konfiguration nennen keine Werte.
- Rechtetrennung in der Datenbank: Die App kann kein DDL ausführen und sich nur mit der eigenen Datenbank verbinden;
  Migrationen laufen in einem eigenen, kurzlebigen Container.
- PostgreSQL ohne Host-Port im internen Netz; `pg_hba` verlangt SCRAM-SHA-256 für Netzwerkverbindungen.
- App und Migration laufen als Benutzer `node` (UID 1000), mit schreibgeschütztem Root-Dateisystem, ohne Linux-
  Capabilities und mit `no-new-privileges`; beschreibbar sind nur `/data` (Volume) und `/tmp` (tmpfs, 64 MB).
  Die Datenbank behält nur die Capabilities, die der offizielle Entrypoint zum Rechtewechsel braucht.
- Kein Docker-Socket-Mount, keine privilegierten Container, Speicherlimits, `init` für sauberes Signal-Handling.
  Die App fährt bei `SIGTERM` geordnet herunter (laufende Spiele werden beim nächsten Start pausiert fortgesetzt).
- Images per Digest fixiert; npm/npx sind aus dem Runtime-Image entfernt. Release-Images werden mit SBOM und
  Provenance-Attestierung veröffentlicht.

Verantwortung des Betreibers:

- `.env` mit `chmod 600` schützen und nicht versionieren (`.gitignore` schließt sie aus).
- Öffentliche Installationen nur über HTTPS betreiben; Host-Firewall so einstellen, dass Port 8080 nur aus dem LAN
  bzw. nur vom Proxy erreichbar ist.
- Images regelmäßig aktualisieren (`git pull && docker compose up -d --build`) und Backups prüfen.
- Docker veröffentlicht Ports an der Host-Firewall (`ufw`) vorbei; `LISTRIX_BIND=127.0.0.1` verwenden, wenn die App
  nur über den Proxy erreichbar sein soll.

Bekannte Grenzen:

- Der Bootstrap-Superuser `postgres` existiert im Datenbank-Container (Modell des offiziellen Images). Er wird nur von
  den Betriebsskripten im Container verwendet und ist von außen nicht erreichbar; `listrix_owner` ist kein Superuser.
- Die Passwörter stehen als Umgebungsvariablen in den Containern (`docker inspect` zeigt sie Nutzern mit Zugriff auf
  den Docker-Daemon). Wer Docker steuern darf, hat ohnehin vollen Zugriff auf den Host.
- Der Healthcheck fragt `/api/ready` alle 15 s ab; diese Anfragen erscheinen bei `LOG_LEVEL=info` im Log.

## Automatisches Deployment

`.github/workflows/deploy.yml` aktualisiert eine Instanz bei jedem Push auf `main`, sobald die CI dafür grün ist. Er
läuft auf einem selbst gehosteten GitHub-Runner auf dem Zielserver, nie für Pull Requests oder Forks.

Einrichtung auf dem Server (Debian, Docker installiert):

1. Dienstbenutzer ohne Root-Rechte, nur mit Docker-Zugriff:
   `useradd --system --create-home --shell /bin/bash --groups docker listrix` und
   `install -d -o listrix -g listrix -m 0750 /opt/listrix`.
2. `/opt/listrix/.env` aus `.env.example` anlegen (Rechte `0600`, Eigentümer `listrix`). Sie liegt außerhalb des
   Checkouts `/opt/listrix/app`, den der Workflow bei jedem Lauf neu setzt.
3. Runner als `listrix` unter `/home/listrix/actions-runner` installieren und am Repository mit den Labels
   `self-hosted,linux,listrix-prod` registrieren; als systemd-Dienst starten (`sudo ./svc.sh install listrix`,
   `sudo ./svc.sh start`).
4. Im Repository unter _Settings → Actions → General_ „Require approval for all external contributors“ wählen,
   damit Workflows aus Forks nie ohne Freigabe laufen.

Ein Lauf holt genau den Commit, für den die CI grün war, baut das Image, startet den Stack (`listrix-migrate` läuft
vor der App), wartet auf `healthy` und prüft `/api/ready`. Schlägt etwas fehl, bleibt der Lauf rot und die Logs
der App stehen im Lauf. Manuell lässt er sich über _Actions → Deploy → Run workflow_ auf `main` starten.
