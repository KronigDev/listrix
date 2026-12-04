#!/bin/sh
# Legt beim ersten Start des Datenbank-Volumes die beiden Listrix-Rollen an:
#   - Owner (Standard listrix_owner): Eigentümer der Datenbank, KEIN Superuser. Führt Migrationen aus.
#   - Runtime (Standard listrix_app): nur Verbindung zur eigenen Datenbank; Tabellenrechte (nur DML im Schema
#     listrix) vergibt anschließend `listrix-migrate`.
# Superuser ist allein der Bootstrap-Benutzer des Images ($POSTGRES_USER, eigenes Passwort); ihn nutzen nur die
# Betriebsskripte im Container (Backup, Restore, Probe-Restore), nie App oder Migration.
# Läuft nur bei leerem Datenverzeichnis (Mechanismus des offiziellen postgres-Images).
# Passwörter werden als psql-Variablen übergeben und per format(%L) gequotet – keine SQL-Interpolation.
set -eu

: "${LISTRIX_DB_OWNER_PASSWORD:?LISTRIX_DB_OWNER_PASSWORD ist nicht gesetzt}"
: "${LISTRIX_DB_APP_PASSWORD:?LISTRIX_DB_APP_PASSWORD ist nicht gesetzt}"
owner="${LISTRIX_DB_OWNER_USER:-listrix_owner}"
role="${LISTRIX_DB_APP_USER:-listrix_app}"

psql -v ON_ERROR_STOP=1 --no-psqlrc --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -v owner="$owner" -v owner_pw="$LISTRIX_DB_OWNER_PASSWORD" \
  -v role="$role" -v pw="$LISTRIX_DB_APP_PASSWORD" <<'SQL'
SELECT format('CREATE ROLE %I LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD %L',
              :'owner', :'owner_pw')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'owner') \gexec
SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'role', :'pw')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'role') \gexec
-- Der Owner besitzt die Anwendungsdatenbank (und damit das Schema public über pg_database_owner).
SELECT format('ALTER DATABASE %I OWNER TO %I', current_database(), :'owner') \gexec
-- Nur Owner und Runtime-Benutzer dürfen sich mit der Anwendungsdatenbank verbinden.
SELECT format('REVOKE ALL ON DATABASE %I FROM PUBLIC', current_database()) \gexec
SELECT format('GRANT CONNECT, TEMPORARY ON DATABASE %I TO %I', current_database(), :'role') \gexec
REVOKE CONNECT ON DATABASE postgres FROM PUBLIC;
SQL

echo "Rollen ${owner} (Owner, kein Superuser) und ${role} (Runtime) angelegt."
