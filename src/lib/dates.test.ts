import { describe, expect, it } from 'vitest';
import { formatDayLabel, formatWeekRangeLabel, shiftWeek, startOfWeekISO, weekDays } from './dates';

describe('startOfWeekISO', () => {
  it('resolves to the Monday of the given date\'s week', () => {
    // 2026-09-16 is a Wednesday.
    expect(startOfWeekISO(new Date('2026-09-16T12:00:00'))).toBe('2026-09-14');
  });

  it('is a no-op when the date is already a Monday', () => {
    expect(startOfWeekISO(new Date('2026-09-14T12:00:00'))).toBe('2026-09-14');
  });
});

describe('weekDays', () => {
  it('returns the 7 ISO dates from Monday through Sunday', () => {
    expect(weekDays('2026-09-14')).toEqual([
      '2026-09-14',
      '2026-09-15',
      '2026-09-16',
      '2026-09-17',
      '2026-09-18',
      '2026-09-19',
      '2026-09-20',
    ]);
  });
});

describe('shiftWeek', () => {
  it('moves forward by whole weeks', () => {
    expect(shiftWeek('2026-09-14', 1)).toBe('2026-09-21');
  });

  it('moves backward by whole weeks', () => {
    expect(shiftWeek('2026-09-14', -1)).toBe('2026-09-07');
  });

  it('is a no-op for a zero shift', () => {
    expect(shiftWeek('2026-09-14', 0)).toBe('2026-09-14');
  });
});

describe('formatDayLabel', () => {
  it('formats as a short weekday plus day number', () => {
    expect(formatDayLabel('2026-09-16')).toBe('Wed 16');
  });
});

describe('formatWeekRangeLabel', () => {
  it('formats the Monday-to-Sunday range', () => {
    expect(formatWeekRangeLabel('2026-09-14')).toBe('Sep 14 – Sep 20');
  });
});
