import { useMemo } from 'react';
import { formatDayLabel, startOfWeekISO, todayISO, weekDays } from '../lib/dates';
import { currentStreak, isDayFulfilled, weekCompletionRate, weeklyTrend } from '../lib/metrics';
import type { Task } from '../types';
import MiniBarChart, { BarDatum } from './MiniBarChart';
import StatTile from './StatTile';

interface SummaryViewProps {
  tasks: Task[];
}

function pct(rate: number | null): string {
  return rate === null ? '—' : `${Math.round(rate * 100)}%`;
}

export default function SummaryView({ tasks }: SummaryViewProps) {
  const today = todayISO();
  const weekStart = startOfWeekISO();

  const todayFulfilled = isDayFulfilled(tasks, today);
  const weekRate = weekCompletionRate(tasks, weekStart);
  const streak = currentStreak(tasks, today);

  const weekBars: BarDatum[] = useMemo(() => {
    return weekDays(weekStart).map((day) => {
      const dayTasksCount = tasks.filter((t) => t.scheduling.type === 'day' && t.scheduling.date === day).length;
      const doneCount = tasks.filter(
        (t) => t.scheduling.type === 'day' && t.scheduling.date === day && t.completedAt
      ).length;
      const value = dayTasksCount === 0 ? null : doneCount / dayTasksCount;
      return {
        label: formatDayLabel(day).slice(0, 3),
        value,
        tooltip: dayTasksCount === 0 ? `${formatDayLabel(day)}: no tasks` : `${formatDayLabel(day)}: ${doneCount}/${dayTasksCount} done`,
      };
    });
  }, [tasks, weekStart]);

  const trendBars: BarDatum[] = useMemo(() => {
    return weeklyTrend(tasks, weekStart, 6).map((point) => ({
      label: point.weekStart.slice(5),
      value: point.rate,
      tooltip: point.rate === null ? 'No tasks that week' : `Week of ${point.weekStart}: ${Math.round(point.rate * 100)}% of days fulfilled`,
    }));
  }, [tasks, weekStart]);

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Today" value={todayFulfilled ? 'Fulfilled' : '—'} />
        <StatTile label="This week" value={pct(weekRate)} hint="days fully done" />
        <StatTile label="Streak" value={`${streak}`} hint={streak === 1 ? 'day' : 'days'} />
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-text">This week, day by day</h2>
        <MiniBarChart data={weekBars} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-text">Last 6 weeks</h2>
        <MiniBarChart data={trendBars} />
      </section>
    </div>
  );
}
