export type Priority = 'low' | 'normal' | 'high';

export interface Task {
  id: string;
  title: string;
  notes?: string;
  createdAt: string;
  completedAt?: string;
  /** Last change on any device; the newest edit wins when syncing. */
  updatedAt?: string;
  priority?: Priority;
  /** One lowercase label without the '#', e.g. 'gym'. */
  tag?: string;
  scheduling: Schedule;
}

export type Schedule = DaySchedule | WeekSchedule | MonthSchedule;

export interface DaySchedule {
  type: 'day';
  date: string; // 'YYYY-MM-DD'
}

export interface WeekSchedule {
  type: 'week';
  weekStart: string; // 'YYYY-MM-DD', Monday of the week
}

export interface MonthSchedule {
  type: 'month';
  month: string; // 'YYYY-MM'
}
