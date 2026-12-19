import { config } from '../config.js';
import type { DbAdapter } from './adapter.js';
import { PostgresAdapter } from './postgres.js';
import { SqliteAdapter } from './sqlite.js';

let dbInstance: DbAdapter | null = null;

export async function getDb(): Promise<DbAdapter> {
  if (dbInstance) return dbInstance;
  if (config.db.provider === 'postgres') {
    dbInstance = new PostgresAdapter(config.db.databaseUrl);
  } else {
    dbInstance = new SqliteAdapter(config.db.sqlitePath);
  }
  await dbInstance.init();
  return dbInstance;
}

export async function closeDb(): Promise<void> {
  if (dbInstance) {
    await dbInstance.close();
    dbInstance = null;
  }
}
