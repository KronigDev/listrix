import { runMigrations } from './db/migrate.ts';

/** Einmaliger Migrationslauf mit dem Owner-Benutzer (Docker-Dienst `listrix-migrate`). */
const url = process.env.MIGRATION_DATABASE_URL;
const role = process.env.DB_RUNTIME_ROLE ?? 'listrix_app';
if (!url) {
  process.stderr.write('MIGRATION_DATABASE_URL ist nicht gesetzt\n');
  process.exit(1);
}
try {
  await runMigrations(url, role);
  process.stdout.write('Migrationen angewendet.\n');
} catch (err) {
  process.stderr.write(`Migration fehlgeschlagen: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
}
