import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync as DatabaseSyncType, SQLInputValue } from 'node:sqlite';
import type { DbAdapter, RunResult, SqlParam } from './adapter.js';
import { SQLITE_SCHEMA } from './sqliteSchema.js';

function normalizeParam(p: SqlParam): SQLInputValue {
  if (typeof p === 'boolean') return p ? 1 : 0;
  return p;
}

export class SqliteAdapter implements DbAdapter {
  readonly provider = 'sqlite' as const;
  private db: DatabaseSyncType | null = null;

  constructor(private readonly filePath: string) {}

  async init(): Promise<void> {
    const { DatabaseSync } = await import('node:sqlite');
    if (this.filePath !== ':memory:') {
      fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    }
    this.db = new DatabaseSync(this.filePath);
    this.db.exec(SQLITE_SCHEMA);
  }

  private getConn(): DatabaseSyncType {
    if (!this.db) throw new Error('SQLite database is not initialized.');
    return this.db;
  }

  async query<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T[]> {
    const stmt = this.getConn().prepare(sql);
    const rows = stmt.all(...params.map(normalizeParam)) as unknown as T[];
    return rows;
  }

  async queryOne<T = Record<string, unknown>>(
    sql: string,
    params: SqlParam[] = []
  ): Promise<T | null> {
    const stmt = this.getConn().prepare(sql);
    const row = stmt.get(...params.map(normalizeParam)) as unknown as T | undefined;
    return row ?? null;
  }

  async execute(sql: string, params: SqlParam[] = []): Promise<RunResult> {
    const stmt = this.getConn().prepare(sql);
    const info = stmt.run(...params.map(normalizeParam));
    return { changes: Number(info.changes ?? 0) };
  }

  async transaction<T>(fn: (tx: DbAdapter) => Promise<T>): Promise<T> {
    const conn = this.getConn();
    conn.exec('BEGIN IMMEDIATE');
    try {
      const result = await fn(this);
      conn.exec('COMMIT');
      return result;
    } catch (err) {
      conn.exec('ROLLBACK');
      throw err;
    }
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}
