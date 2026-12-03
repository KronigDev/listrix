import { randomBytes } from 'node:crypto';
import pg from 'pg';
import { inject } from 'vitest';
import { createDb, type Database } from '../../src/db/pool.ts';

const RUNTIME_ROLE = 'listrix_app';
const RUNTIME_PASSWORD = 'test-runtime-password';
const TEMPLATE_DB = 'listrix_template';

export interface TestDatabase {
  url: string;
  ownerUrl: string;
  name: string;
  db: Database;
  drop(): Promise<void>;
}

function url(user: string, password: string, database: string): string {
  const { host, port } = inject('pg');
  return `postgres://${user}:${encodeURIComponent(password)}@${host}:${port}/${database}`;
}

/** Eigene, frisch migrierte Datenbank (Klon der Template-DB) mit Runtime-Benutzer. */
export async function createTestDatabase(): Promise<TestDatabase> {
  const { ownerUser, ownerPassword } = inject('pg');
  const name = `t_${randomBytes(6).toString('hex')}`;
  const admin = new pg.Client({ connectionString: url(ownerUser, ownerPassword, 'postgres') });
  await admin.connect();
  // CREATE DATABASE … TEMPLATE braucht eine Template-DB ohne offene Verbindungen.
  for (let i = 0; ; i++) {
    try {
      await admin.query(`CREATE DATABASE ${name} TEMPLATE ${TEMPLATE_DB}`);
      break;
    } catch (e) {
      if (i > 50) throw e;
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  await admin.end();
  const runtimeUrl = url(RUNTIME_ROLE, RUNTIME_PASSWORD, name);
  const db = createDb(runtimeUrl);
  return {
    url: runtimeUrl,
    ownerUrl: url(ownerUser, ownerPassword, name),
    name,
    db,
    async drop() {
      await db.close();
      const c = new pg.Client({ connectionString: url(ownerUser, ownerPassword, 'postgres') });
      await c.connect();
      await c.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
      await c.end();
    },
  };
}
