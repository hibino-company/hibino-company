export type TaskCategory = 'housework' | 'other';

export type Task = {
  id: string;
  title: string;
  category: TaskCategory;
  dueDate: string | null;
  memo: string | null;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateTaskInput = {
  title: string;
  category?: TaskCategory;
  dueDate?: string | null;
  memo?: string | null;
};

export type UpdateTaskInput = Partial<CreateTaskInput> & {
  isCompleted?: boolean;
};
