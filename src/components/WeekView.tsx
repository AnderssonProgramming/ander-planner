import { useMemo, useState } from 'react';
import { formatDayLabel, formatWeekRangeLabel, isToday, shiftWeek, startOfWeekISO, weekDays } from '../lib/dates';
import type { Task } from '../types';
import QuickAdd from './QuickAdd';
import TaskItem from './TaskItem';

interface WeekViewProps {
  tasks: Task[];
  onAdd: (title: string, scheduling: Task['scheduling']) => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

export default function WeekView({ tasks, onAdd, onToggle, onRemove }: WeekViewProps) {
  const [weekStart, setWeekStart] = useState(() => startOfWeekISO());
  const days = useMemo(() => weekDays(weekStart), [weekStart]);

  const weekTasks = useMemo(
    () => tasks.filter((t) => t.scheduling.type === 'week' && t.scheduling.weekStart === weekStart),
    [tasks, weekStart]
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between">
        <button
          type="button"
          onClick={() => setWeekStart((w) => shiftWeek(w, -1))}
          className="rounded-md border border-border px-3 py-1.5 text-sm text-muted hover:text-text"
        >
          ← Prev
        </button>
        <span className="text-sm font-medium text-text">{formatWeekRangeLabel(weekStart)}</span>
        <button
          type="button"
          onClick={() => setWeekStart((w) => shiftWeek(w, 1))}
          className="rounded-md border border-border px-3 py-1.5 text-sm text-muted hover:text-text"
        >
          Next →
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
        <h2 className="text-sm font-semibold text-accent-week">This week (no fixed day)</h2>
        <QuickAdd
          placeholder="Something for sometime this week..."
          accentClassName="focus:border-accent-week"
          onAdd={(title) => onAdd(title, { type: 'week', weekStart })}
        />
        <div className="flex flex-col gap-2">
          {weekTasks.map((t) => (
            <TaskItem key={t.id} task={t} onToggle={onToggle} onRemove={onRemove} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-7">
        {days.map((day) => {
          const dayTasks = tasks.filter((t) => t.scheduling.type === 'day' && t.scheduling.date === day);
          return (
            <div
              key={day}
              className={`flex flex-col gap-2 rounded-lg border p-3 ${
                isToday(day) ? 'border-accent' : 'border-border'
              } bg-surface`}
            >
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">{formatDayLabel(day)}</h3>
              <div className="flex flex-col gap-2">
                {dayTasks.map((t) => (
                  <TaskItem key={t.id} task={t} onToggle={onToggle} onRemove={onRemove} compact />
                ))}
              </div>
              <QuickAdd
                placeholder="Add task"
                compact
                onAdd={(title) => onAdd(title, { type: 'day', date: day })}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
