import { addDays, format, isSameDay, parseISO, startOfWeek as fnsStartOfWeek, subWeeks } from 'date-fns';

export const DATE_FMT = 'yyyy-MM-dd';

export function todayISO(): string {
  return format(new Date(), DATE_FMT);
}

export function toISO(date: Date): string {
  return format(date, DATE_FMT);
}

export function fromISO(iso: string): Date {
  return parseISO(iso);
}

/** Monday-based start of week, as an ISO date string. */
export function startOfWeekISO(date: Date = new Date()): string {
  return toISO(fnsStartOfWeek(date, { weekStartsOn: 1 }));
}

export function weekDays(weekStartIso: string): string[] {
  const start = fromISO(weekStartIso);
  return Array.from({ length: 7 }, (_, i) => toISO(addDays(start, i)));
}

export function shiftWeek(weekStartIso: string, deltas: number): string {
  const start = fromISO(weekStartIso);
  return toISO(deltas < 0 ? subWeeks(start, -deltas) : addDays(start, deltas * 7));
}

export function isToday(iso: string): boolean {
  return isSameDay(fromISO(iso), new Date());
}

export function formatDayLabel(iso: string): string {
  return format(fromISO(iso), 'EEE d');
}

export function formatWeekRangeLabel(weekStartIso: string): string {
  const start = fromISO(weekStartIso);
  const end = addDays(start, 6);
  return `${format(start, 'MMM d')} – ${format(end, 'MMM d')}`;
}
