import type { CreateTaskInput, Task, UpdateTaskInput } from '@/types/task';
import { getDatabase } from './index';

type TaskRow = {
  id: string;
  title: string;
  category: Task['category'];
  due_date: string | null;
  memo: string | null;
  is_completed: number;
  created_at: string;
  updated_at: string;
};

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    dueDate: row.due_date,
    memo: row.memo,
    isCompleted: row.is_completed === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function createId() {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export async function getTasksByDate(date: string): Promise<Task[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<TaskRow>(
    'SELECT * FROM tasks WHERE due_date = ? AND is_completed = 0 ORDER BY created_at ASC',
    date,
  );
  return rows.map(toTask);
}

export async function getAnytimeTasks(): Promise<Task[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<TaskRow>(
    'SELECT * FROM tasks WHERE due_date IS NULL AND is_completed = 0 ORDER BY created_at ASC',
  );
  return rows.map(toTask);
}

export async function getAllTasks(): Promise<Task[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<TaskRow>(
    'SELECT * FROM tasks ORDER BY due_date IS NULL, due_date ASC, created_at ASC',
  );
  return rows.map(toTask);
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const database = await getDatabase();
  const title = input.title.trim();
  if (!title) {
    throw new Error('タスクのタイトルを入力してください。');
  }

  const now = new Date().toISOString();
  const task: Task = {
    id: createId(),
    title,
    category: input.category ?? 'other',
    dueDate: input.dueDate ?? null,
    memo: input.memo?.trim() || null,
    isCompleted: false,
    createdAt: now,
    updatedAt: now,
  };

  await database.runAsync(
    `INSERT INTO tasks
      (id, title, category, due_date, memo, is_completed, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    task.id,
    task.title,
    task.category,
    task.dueDate,
    task.memo,
    0,
    task.createdAt,
    task.updatedAt,
  );

  return task;
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<void> {
  const database = await getDatabase();
  const current = await database.getFirstAsync<TaskRow>(
    'SELECT * FROM tasks WHERE id = ?',
    id,
  );

  if (!current) {
    throw new Error('更新するタスクが見つかりません。');
  }

  const next = {
    title: input.title === undefined ? current.title : input.title.trim(),
    category: input.category ?? current.category,
    dueDate: input.dueDate === undefined ? current.due_date : input.dueDate,
    memo: input.memo === undefined ? current.memo : input.memo?.trim() || null,
    isCompleted: input.isCompleted ?? current.is_completed === 1,
    updatedAt: new Date().toISOString(),
  };

  if (!next.title) {
    throw new Error('タスクのタイトルを入力してください。');
  }

  await database.runAsync(
    `UPDATE tasks SET
      title = ?, category = ?, due_date = ?, memo = ?,
      is_completed = ?, updated_at = ?
      WHERE id = ?`,
    next.title,
    next.category,
    next.dueDate,
    next.memo,
    next.isCompleted ? 1 : 0,
    next.updatedAt,
    id,
  );
}

export async function setTaskCompleted(id: string, isCompleted: boolean): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    'UPDATE tasks SET is_completed = ?, updated_at = ? WHERE id = ?',
    isCompleted ? 1 : 0,
    new Date().toISOString(),
    id,
  );
}

export async function deleteTask(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM tasks WHERE id = ?', id);
}
