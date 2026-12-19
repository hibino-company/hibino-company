import type {
  CreateScheduleInput,
  Schedule,
  UpdateScheduleInput,
} from '@/types/schedule';
import { getDatabase } from './index';

type ScheduleRow = {
  id: string;
  title: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  memo: string | null;
  color: string;
  created_at: string;
  updated_at: string;
};

function toSchedule(row: ScheduleRow): Schedule {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    location: row.location,
    memo: row.memo,
    color: row.color,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function createId() {
  return `schedule-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export async function getSchedulesByDate(date: string): Promise<Schedule[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<ScheduleRow>(
    'SELECT * FROM schedules WHERE date = ? ORDER BY start_time IS NULL, start_time ASC, created_at ASC',
    date,
  );
  return rows.map(toSchedule);
}

export async function getAllSchedules(): Promise<Schedule[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<ScheduleRow>(
    'SELECT * FROM schedules ORDER BY date ASC, start_time IS NULL, start_time ASC',
  );
  return rows.map(toSchedule);
}

export async function createSchedule(input: CreateScheduleInput): Promise<Schedule> {
  const database = await getDatabase();
  const now = new Date().toISOString();
  const schedule: Schedule = {
    id: createId(),
    title: input.title.trim(),
    date: input.date,
    startTime: input.startTime ?? null,
    endTime: input.endTime ?? null,
    location: input.location?.trim() || null,
    memo: input.memo?.trim() || null,
    color: input.color ?? '#FFDA55',
    createdAt: now,
    updatedAt: now,
  };

  if (!schedule.title) {
    throw new Error('予定のタイトルを入力してください。');
  }

  await database.runAsync(
    `INSERT INTO schedules
      (id, title, date, start_time, end_time, location, memo, color, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    schedule.id,
    schedule.title,
    schedule.date,
    schedule.startTime,
    schedule.endTime,
    schedule.location,
    schedule.memo,
    schedule.color,
    schedule.createdAt,
    schedule.updatedAt,
  );

  return schedule;
}

export async function updateSchedule(
  id: string,
  input: UpdateScheduleInput,
): Promise<void> {
  const database = await getDatabase();
  const current = await database.getFirstAsync<ScheduleRow>(
    'SELECT * FROM schedules WHERE id = ?',
    id,
  );

  if (!current) {
    throw new Error('更新する予定が見つかりません。');
  }

  const next = {
    title: input.title === undefined ? current.title : input.title.trim(),
    date: input.date ?? current.date,
    startTime: input.startTime === undefined ? current.start_time : input.startTime,
    endTime: input.endTime === undefined ? current.end_time : input.endTime,
    location: input.location === undefined ? current.location : input.location?.trim() || null,
    memo: input.memo === undefined ? current.memo : input.memo?.trim() || null,
    color: input.color ?? current.color,
    updatedAt: new Date().toISOString(),
  };

  if (!next.title) {
    throw new Error('予定のタイトルを入力してください。');
  }

  await database.runAsync(
    `UPDATE schedules SET
      title = ?, date = ?, start_time = ?, end_time = ?, location = ?,
      memo = ?, color = ?, updated_at = ?
      WHERE id = ?`,
    next.title,
    next.date,
    next.startTime,
    next.endTime,
    next.location,
    next.memo,
    next.color,
    next.updatedAt,
    id,
  );
}

export async function deleteSchedule(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM schedules WHERE id = ?', id);
}
