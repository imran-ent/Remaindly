import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL, DB_NAME, SCHEMA_VERSION } from '@/db/schema';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function openAndMigrate(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const versionRow = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version;',
  );
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion < SCHEMA_VERSION) {
    await db.execAsync(`
      BEGIN TRANSACTION;
      ${CREATE_TABLES_SQL}
      PRAGMA user_version = ${SCHEMA_VERSION};
      COMMIT;
    `);
  }

  return db;
}

/** Single shared async SQLite connection, migrated on first open. */
export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openAndMigrate().catch((error) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}
