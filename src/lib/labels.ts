import type { Schedule } from '../types';
import { formatMonthLabel, formatWeekRangeLabel, monthISO, relativeDayLabel, startOfWeekISO, shiftMonth, shiftWeek } from './dates';

/** Short human label for when a task is planned: "Tomorrow", "This week", "January 2027". */
export function scheduleLabel(s: Schedule, todayIso: string): string {
  const today = new Date(`${todayIso}T12:00:00`);
  if (s.type === 'day') return relativeDayLabel(s.date, todayIso);
  if (s.type === 'week') {
    const thisWeek = startOfWeekISO(today);
    if (s.weekStart === thisWeek) return 'This week';
    if (s.weekStart === shiftWeek(thisWeek, 1)) return 'Next week';
    return `Week of ${formatWeekRangeLabel(s.weekStart)}`;
  }
  const thisMonth = monthISO(today);
  if (s.month === thisMonth) return 'This month';
  if (s.month === shiftMonth(thisMonth, 1)) return 'Next month';
  return formatMonthLabel(s.month);
}

export function scheduleKind(s: Schedule): 'day' | 'week' | 'month' {
  return s.type;
}
