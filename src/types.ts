export interface Task {
  id: string;
  title: string;
  notes?: string;
  createdAt: string;
  completedAt?: string;
  scheduling: DaySchedule | WeekSchedule;
}

export interface DaySchedule {
  type: 'day';
  date: string; // 'YYYY-MM-DD'
}

export interface WeekSchedule {
  type: 'week';
  weekStart: string; // 'YYYY-MM-DD', Monday of the week
}
