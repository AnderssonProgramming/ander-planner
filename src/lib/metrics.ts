import { addDays } from 'date-fns';
import type { Task } from '../types';
import { fromISO, shiftWeek, toISO, weekDays } from './dates';

function tasksForDay(tasks: Task[], dateIso: string): Task[] {
  return tasks.filter((t) => t.scheduling.type === 'day' && t.scheduling.date === dateIso);
}

/** A day is "fulfilled" only if it had tasks and every one of them was completed. */
export function isDayFulfilled(tasks: Task[], dateIso: string): boolean {
  const dayTasks = tasksForDay(tasks, dateIso);
  if (dayTasks.length === 0) return false;
  return dayTasks.every((t) => Boolean(t.completedAt));
}

export function dayHasTasks(tasks: Task[], dateIso: string): boolean {
  return tasksForDay(tasks, dateIso).length > 0;
}

/** Fulfilled days / days that actually had tasks, for the given week. Null if no days had tasks. */
export function weekCompletionRate(tasks: Task[], weekStartIso: string): number | null {
  const days = weekDays(weekStartIso);
  const daysWithTasks = days.filter((d) => dayHasTasks(tasks, d));
  if (daysWithTasks.length === 0) return null;
  const fulfilled = daysWithTasks.filter((d) => isDayFulfilled(tasks, d));
  return fulfilled.length / daysWithTasks.length;
}

/** Consecutive fulfilled days walking backward from (and including) today. */
export function currentStreak(tasks: Task[], todayIso: string): number {
  let streak = 0;
  let cursor = todayIso;
  while (dayHasTasks(tasks, cursor) && isDayFulfilled(tasks, cursor)) {
    streak += 1;
    cursor = toISO(addDays(fromISO(cursor), -1));
  }
  return streak;
}

export interface WeekTrendPoint {
  weekStart: string;
  rate: number | null;
}

export function weeklyTrend(tasks: Task[], currentWeekStartIso: string, weeksBack = 6): WeekTrendPoint[] {
  const points: WeekTrendPoint[] = [];
  for (let i = weeksBack - 1; i >= 0; i -= 1) {
    const weekStart = shiftWeek(currentWeekStartIso, -i);
    points.push({ weekStart, rate: weekCompletionRate(tasks, weekStart) });
  }
  return points;
}

// ── Views ───────────────────────────────────────────────────────────────────

export function tasksOnDay(tasks: Task[], dateIso: string): Task[] {
  return tasksForDay(tasks, dateIso);
}

export function dayProgress(tasks: Task[], dateIso: string): { done: number; total: number } {
  const dayTasks = tasksForDay(tasks, dateIso);
  return { done: dayTasks.filter((t) => t.completedAt).length, total: dayTasks.length };
}

/** Open tasks from days before today, oldest first. */
export function overdueTasks(tasks: Task[], todayIso: string): Task[] {
  return tasks
    .filter((t) => t.scheduling.type === 'day' && t.scheduling.date < todayIso && !t.completedAt)
    .sort((a, b) => (a.scheduling as { date: string }).date.localeCompare((b.scheduling as { date: string }).date));
}

/** Longest run of consecutive fulfilled days ever recorded. */
export function bestStreak(tasks: Task[]): number {
  const dates = [...new Set(tasks.flatMap((t) => (t.scheduling.type === 'day' ? [t.scheduling.date] : [])))].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of dates) {
    if (!isDayFulfilled(tasks, d)) {
      run = 0;
    } else {
      run = prev && toISO(addDays(fromISO(prev), 1)) === d ? run + 1 : 1;
      best = Math.max(best, run);
    }
    prev = d;
  }
  return best;
}
