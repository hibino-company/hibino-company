export type Schedule = {
  id: string;
  title: string;
  date: string;
  startTime: string | null;
  endTime: string | null;
  location: string | null;
  memo: string | null;
  color: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateScheduleInput = {
  title: string;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  location?: string | null;
  memo?: string | null;
  color?: string;
};

export type UpdateScheduleInput = Partial<CreateScheduleInput>;
