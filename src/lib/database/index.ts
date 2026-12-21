import * as SQLite from 'expo-sqlite';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

// user_version を使い、既存DBのデータを保持したまま段階的に更新する。
const DATABASE_MIGRATIONS = [
  {
    version: 1,
    sql: `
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
    `,
  },
] as const;

async function migrateDatabase(database: SQLite.SQLiteDatabase) {
  const versionRow = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = versionRow?.user_version ?? 0;
  const pendingMigrations = DATABASE_MIGRATIONS.filter(
    (migration) => migration.version > currentVersion,
  );

  if (pendingMigrations.length === 0) return;

  await database.execAsync('BEGIN IMMEDIATE;');
  try {
    for (const migration of pendingMigrations) {
      await database.execAsync(migration.sql);
      await database.execAsync(`PRAGMA user_version = ${migration.version};`);
    }
    await database.execAsync('COMMIT;');
  } catch (error) {
    await database.execAsync('ROLLBACK;');
    throw error;
  }
}

export function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('hibino-company.db').then(async (database) => {
      await database.execAsync('PRAGMA journal_mode = WAL;');
      await migrateDatabase(database);
      return database;
    }).catch((error) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}

// MVPでアプリが保存する全データを、1トランザクションで削除する。
export async function clearAllData(): Promise<void> {
  const database = await getDatabase();
  await database.execAsync('BEGIN IMMEDIATE;');
  try {
    await database.execAsync(`
      DELETE FROM schedules;
      DELETE FROM tasks;
      DELETE FROM health_records;
    `);
    await database.execAsync('COMMIT;');
  } catch (error) {
    await database.execAsync('ROLLBACK;');
    throw error;
  }
}
