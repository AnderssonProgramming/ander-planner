import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  format,
  isSameDay,
  parseISO,
  startOfWeek as fnsStartOfWeek,
  subWeeks,
} from 'date-fns';

export const DATE_FMT = 'yyyy-MM-dd';
export const MONTH_FMT = 'yyyy-MM';

export function todayISO(): string {
  return format(new Date(), DATE_FMT);
}

export function toISO(date: Date): string {
  return format(date, DATE_FMT);
}

export function fromISO(iso: string): Date {
  return parseISO(iso);
}

export function addDaysISO(iso: string, days: number): string {
  return toISO(addDays(fromISO(iso), days));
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

export function formatLongDate(iso: string): string {
  return format(fromISO(iso), 'EEEE, MMMM d');
}

export function formatWeekRangeLabel(weekStartIso: string): string {
  const start = fromISO(weekStartIso);
  const end = addDays(start, 6);
  return `${format(start, 'MMM d')} – ${format(end, 'MMM d')}`;
}

/** 'Today', 'Tomorrow', 'Yesterday', a weekday within a week, else 'Mon, Dec 28'. */
export function relativeDayLabel(iso: string, todayIso: string): string {
  const diff = differenceInCalendarDays(fromISO(iso), fromISO(todayIso));
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff > 1 && diff < 7) return format(fromISO(iso), 'EEEE');
  return format(fromISO(iso), 'EEE, MMM d');
}

// ── Months ──────────────────────────────────────────────────────────────────

export function monthISO(date: Date = new Date()): string {
  return format(date, MONTH_FMT);
}

export function monthOf(iso: string): string {
  return iso.slice(0, 7);
}

export function shiftMonth(month: string, delta: number): string {
  return format(addMonths(parseISO(`${month}-01`), delta), MONTH_FMT);
}

export function formatMonthLabel(month: string): string {
  return format(parseISO(`${month}-01`), 'MMMM yyyy');
}

/** Six Monday-based weeks (42 days) covering the month, padded with the neighbours' days. */
export function monthGrid(month: string): string[] {
  const start = fnsStartOfWeek(parseISO(`${month}-01`), { weekStartsOn: 1 });
  return Array.from({ length: 42 }, (_, i) => toISO(addDays(start, i)));
}
