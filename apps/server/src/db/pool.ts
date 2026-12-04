import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema.ts';

export type Db = NodePgDatabase<typeof schema>;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
export type Executor = Db | Tx;

export interface Database {
  pool: pg.Pool;
  db: Db;
  ping(): Promise<void>;
  close(): Promise<void>;
}

export interface PoolOptions {
  max?: number;
  statementTimeoutMs?: number;
  /** Wartezeit auf eine neue Verbindung (Standard 5 s); Tests unter Docker-Last brauchen mehr. */
  connectionTimeoutMs?: number;
}

/** Verbindungspool mit festen Zeitlimits; die App verbindet sich ausschließlich mit dem Runtime-Benutzer. */
export function createDb(url: string, opts: PoolOptions = {}): Database {
  const pool = new pg.Pool({
    connectionString: url,
    max: opts.max ?? 10,
    statement_timeout: opts.statementTimeoutMs ?? 5000,
    idle_in_transaction_session_timeout: 10_000,
    connectionTimeoutMillis: opts.connectionTimeoutMs ?? 5000,
    idleTimeoutMillis: 30_000,
    application_name: 'listrix',
  });
  // Fehler ruhender Verbindungen (z. B. DB-Neustart) dürfen den Prozess nicht beenden.
  pool.on('error', () => undefined);
  const db = drizzle(pool, { schema });
  return {
    pool,
    db,
    async ping() {
      await pool.query('SELECT 1');
    },
    async close() {
      await pool.end();
    },
  };
}

export async function withTx<T>(db: Db, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return db.transaction(fn);
}
