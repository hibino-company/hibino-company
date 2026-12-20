// 健康記録をSQLiteに保存・読み込みする処理をまとめたファイルです。
import type {
  CreateHealthRecordInput,
  HealthLevel,
  HealthRecord,
} from '@/types/health-record';
import { getDatabase } from './index';

// SQLiteから取得したデータの形式です。
// SQLiteでは列名にスネークケースを使っています。
type HealthRecordRow = {
  id: string;
  date: string;
  physical_condition: number | null;
  mood: number | null;
  memo: string | null;
  created_at: string;
};

// SQLiteのデータを、アプリで使う形式に変換します。
function toHealthRecord(row: HealthRecordRow): HealthRecord {
  return {
    id: row.id,
    date: row.date,
    physicalCondition: row.physical_condition as HealthLevel | null,
    mood: row.mood as HealthLevel | null,
    memo: row.memo,
    createdAt: row.created_at,
  };
}

// 記録ごとに重複しないIDを作ります。
function createId() {
  return `health-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// 指定した日付の健康記録を、新しい順に取得します。
export async function getHealthRecordsByDate(date: string): Promise<HealthRecord[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<HealthRecordRow>(
    'SELECT * FROM health_records WHERE date = ? ORDER BY created_at DESC',
    date,
  );

  return rows.map(toHealthRecord);
}

// 保存されている健康記録を、すべて新しい順に取得します。
export async function getAllHealthRecords(): Promise<HealthRecord[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<HealthRecordRow>(
    'SELECT * FROM health_records ORDER BY date DESC, created_at DESC',
  );

  return rows.map(toHealthRecord);
}

// 新しい健康記録を保存します。
// 体調・気分・メモのうち、最低1つは入力する必要があります。
export async function createHealthRecord(
  input: CreateHealthRecordInput,
): Promise<HealthRecord> {
  const database = await getDatabase();
  const memo = input.memo?.trim() || null;
  const physicalCondition = input.physicalCondition ?? null;
  const mood = input.mood ?? null;

  // 何も入力されていない空の記録は保存しません。
  if (physicalCondition === null && mood === null && !memo) {
    throw new Error('体調・気分・メモのどれかを入力してください。');
  }

  // 体調と気分は1〜5の範囲だけ受け付けます。
  if (
    (physicalCondition !== null && (physicalCondition < 1 || physicalCondition > 5)) ||
    (mood !== null && (mood < 1 || mood > 5))
  ) {
    throw new Error('体調と気分は1〜5で入力してください。');
  }

  const record: HealthRecord = {
    id: createId(),
    date: input.date,
    physicalCondition,
    mood,
    memo,
    createdAt: new Date().toISOString(),
  };

  // 毎回新しいIDで追加するため、同じ日でも複数回記録できます。
  await database.runAsync(
    `INSERT INTO health_records
      (id, date, physical_condition, mood, memo, created_at)
      VALUES (?, ?, ?, ?, ?, ?)`,
    record.id,
    record.date,
    record.physicalCondition,
    record.mood,
    record.memo,
    record.createdAt,
  );

  return record;
}

// 指定した健康記録を削除します。
export async function deleteHealthRecord(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM health_records WHERE id = ?', id);
}
