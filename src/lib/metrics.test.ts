import { describe, expect, it } from 'vitest';
import { currentStreak, isDayFulfilled, weekCompletionRate, weeklyTrend } from './metrics';
import type { Task } from '../types';

let nextId = 0;

function dayTask(date: string, completed: boolean): Task {
  nextId += 1;
  return {
    id: `t${nextId}`,
    title: `task ${nextId}`,
    createdAt: '2026-01-01T00:00:00.000Z',
    completedAt: completed ? '2026-01-01T01:00:00.000Z' : undefined,
    scheduling: { type: 'day', date },
  };
}

describe('isDayFulfilled', () => {
  it('is false for a day with no tasks', () => {
    expect(isDayFulfilled([], '2026-09-16')).toBe(false);
  });

  it('is false when at least one task is incomplete', () => {
    const tasks = [dayTask('2026-09-16', true), dayTask('2026-09-16', false)];
    expect(isDayFulfilled(tasks, '2026-09-16')).toBe(false);
  });

  it('is true when every task for that day is complete', () => {
    const tasks = [dayTask('2026-09-16', true), dayTask('2026-09-16', true)];
    expect(isDayFulfilled(tasks, '2026-09-16')).toBe(true);
  });

  it('ignores tasks scheduled on other days', () => {
    const tasks = [dayTask('2026-09-16', true), dayTask('2026-09-17', false)];
    expect(isDayFulfilled(tasks, '2026-09-16')).toBe(true);
  });
});

describe('weekCompletionRate', () => {
  it('is null when no day in the week has tasks', () => {
    expect(weekCompletionRate([], '2026-09-14')).toBeNull();
  });

  it('counts only days that had tasks, ignoring empty days', () => {
    const tasks = [
      dayTask('2026-09-14', true), // Mon: fulfilled
      dayTask('2026-09-16', false), // Wed: not fulfilled
      // Tue/Thu/Fri/Sat/Sun have no tasks and should not count
    ];
    expect(weekCompletionRate(tasks, '2026-09-14')).toBe(0.5);
  });

  it('is 1 when every day with tasks was fulfilled', () => {
    const tasks = [dayTask('2026-09-14', true), dayTask('2026-09-15', true)];
    expect(weekCompletionRate(tasks, '2026-09-14')).toBe(1);
  });
});

describe('currentStreak', () => {
  it('is 0 when today is not fulfilled', () => {
    const tasks = [dayTask('2026-09-16', false)];
    expect(currentStreak(tasks, '2026-09-16')).toBe(0);
  });

  it('counts consecutive fulfilled days walking backward from today', () => {
    const tasks = [
      dayTask('2026-09-16', true), // today
      dayTask('2026-09-15', true), // yesterday
      dayTask('2026-09-14', false), // breaks the streak
    ];
    expect(currentStreak(tasks, '2026-09-16')).toBe(2);
  });

  it('stops the streak at a day with no tasks', () => {
    const tasks = [dayTask('2026-09-16', true)];
    expect(currentStreak(tasks, '2026-09-16')).toBe(1);
  });
});

describe('weeklyTrend', () => {
  it('returns one point per week, oldest first, ending at the current week', () => {
    const tasks = [dayTask('2026-09-14', true)];
    const points = weeklyTrend(tasks, '2026-09-14', 3);

    expect(points.map((p) => p.weekStart)).toEqual(['2026-08-31', '2026-09-07', '2026-09-14']);
    expect(points[2].rate).toBe(1);
    expect(points[0].rate).toBeNull();
  });
});

describe('view helpers', () => {
  it('lists open past-day tasks, oldest first', async () => {
    const { overdueTasks } = await import('./metrics');
    const a = dayTask('2026-09-14', false);
    const b = dayTask('2026-09-12', false);
    const done = dayTask('2026-09-13', true);
    const todays = dayTask('2026-09-16', false);
    expect(overdueTasks([a, b, done, todays], '2026-09-16').map((t) => t.id)).toEqual([b.id, a.id]);
  });

  it('finds the best streak even when it is not the current one', async () => {
    const { bestStreak } = await import('./metrics');
    const tasks = [
      dayTask('2026-09-01', true),
      dayTask('2026-09-02', true),
      dayTask('2026-09-03', true),
      dayTask('2026-09-04', false),
      dayTask('2026-09-10', true),
    ];
    expect(bestStreak(tasks)).toBe(3);
  });
});
