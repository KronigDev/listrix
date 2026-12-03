#!/bin/sh
# Legt beim ersten Start des Datenbank-Volumes den eingeschränkten Runtime-Benutzer an.
# Die Rechte auf Tabellen vergibt anschließend `listrix-migrate` (nur DML im Schema listrix).
# Läuft nur bei leerem Datenverzeichnis (Mechanismus des offiziellen postgres-Images).
# Das Passwort wird als psql-Variable übergeben und per format(%L) gequotet – keine SQL-Interpolation.
set -eu

: "${LISTRIX_DB_APP_PASSWORD:?LISTRIX_DB_APP_PASSWORD ist nicht gesetzt}"
role="${LISTRIX_DB_APP_USER:-listrix_app}"

psql -v ON_ERROR_STOP=1 --no-psqlrc --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -v role="$role" -v pw="$LISTRIX_DB_APP_PASSWORD" <<'SQL'
SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'role', :'pw')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'role') \gexec
-- Nur Owner und Runtime-Benutzer dürfen sich mit der Anwendungsdatenbank verbinden.
SELECT format('REVOKE ALL ON DATABASE %I FROM PUBLIC', current_database()) \gexec
SELECT format('GRANT CONNECT, TEMPORARY ON DATABASE %I TO %I', current_database(), :'role') \gexec
REVOKE CONNECT ON DATABASE postgres FROM PUBLIC;
SQL

echo "Runtime-Rolle ${role} angelegt."
