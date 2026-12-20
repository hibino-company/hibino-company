import * as SQLite from 'expo-sqlite';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('hibino-company.db').then(async (database) => {
      await database.execAsync(`
        PRAGMA journal_mode = WAL;

        CREATE TABLE IF NOT EXISTS schedules (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          date TEXT NOT NULL,
          start_time TEXT,
          end_time TEXT,
          location TEXT,
          memo TEXT,
          color TEXT NOT NULL DEFAULT '#FFDA55',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS index_schedules_date
        ON schedules (date);

        CREATE TABLE IF NOT EXISTS tasks (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          category TEXT NOT NULL DEFAULT 'other',
          due_date TEXT,
          memo TEXT,
          is_completed INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS index_tasks_due_date
        ON tasks (due_date);

        CREATE TABLE IF NOT EXISTS health_records (
          id TEXT PRIMARY KEY NOT NULL,
          date TEXT NOT NULL,
          physical_condition INTEGER,
          mood INTEGER,
          memo TEXT,
          created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS index_health_records_date
        ON health_records (date);
      `);
      return database;
    }).catch((error) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}
