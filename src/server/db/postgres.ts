import pg from 'pg';
import { convertPlaceholdersToPg, type DbAdapter, type RunResult, type SqlParam } from './adapter.js';

const { Pool } = pg;

export class PostgresAdapter implements DbAdapter {
  readonly provider = 'postgres' as const;
  private pool: pg.Pool;

  constructor(connectionString: string) {
    this.pool = new Pool({
      connectionString,
      ssl: connectionString.includes('localhost') || connectionString.includes('127.0.0.1')
        ? false
        : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }

  async init(): Promise<void> {
    await this.pool.query('SELECT 1');
  }

  async query<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T[]> {
    const res = await this.pool.query(convertPlaceholdersToPg(sql), params);
    return res.rows as T[];
  }

  async queryOne<T = Record<string, unknown>>(
    sql: string,
    params: SqlParam[] = []
  ): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] ?? null;
  }

  async execute(sql: string, params: SqlParam[] = []): Promise<RunResult> {
    const res = await this.pool.query(convertPlaceholdersToPg(sql), params);
    return { changes: res.rowCount ?? 0 };
  }

  async transaction<T>(fn: (tx: DbAdapter) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    const txAdapter: DbAdapter = {
      provider: 'postgres',
      init: async () => {},
      query: async <R = Record<string, unknown>>(sql: string, params: SqlParam[] = []) => {
        const res = await client.query(convertPlaceholdersToPg(sql), params);
        return res.rows as R[];
      },
      queryOne: async <R = Record<string, unknown>>(sql: string, params: SqlParam[] = []) => {
        const res = await client.query(convertPlaceholdersToPg(sql), params);
        return (res.rows[0] as R) ?? null;
      },
      execute: async (sql: string, params: SqlParam[] = []) => {
        const res = await client.query(convertPlaceholdersToPg(sql), params);
        return { changes: res.rowCount ?? 0 };
      },
      transaction: async <R>(inner: (innerTx: DbAdapter) => Promise<R>) => inner(txAdapter),
      close: async () => {},
    };
    try {
      await client.query('BEGIN');
      const result = await fn(txAdapter);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
