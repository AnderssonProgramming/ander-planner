import { useMemo } from 'react';
import { startOfWeekISO, todayISO } from '../lib/dates';
import type { Task } from '../types';
import QuickAdd from './QuickAdd';
import TaskItem from './TaskItem';

interface TodayViewProps {
  tasks: Task[];
  onAdd: (title: string, scheduling: Task['scheduling']) => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

export default function TodayView({ tasks, onAdd, onToggle, onRemove }: TodayViewProps) {
  const today = todayISO();
  const weekStart = startOfWeekISO();

  const dayTasks = useMemo(
    () => tasks.filter((t) => t.scheduling.type === 'day' && t.scheduling.date === today),
    [tasks, today]
  );
  const weekTasks = useMemo(
    () => tasks.filter((t) => t.scheduling.type === 'week' && t.scheduling.weekStart === weekStart),
    [tasks, weekStart]
  );

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-text">Today</h2>
        <QuickAdd placeholder="What's on your mind?" onAdd={(title) => onAdd(title, { type: 'day', date: today })} />
        <div className="flex flex-col gap-2">
          {dayTasks.length === 0 && <p className="text-sm text-muted">Nothing planned yet — add whatever's on your mind.</p>}
          {dayTasks.map((t) => (
            <TaskItem key={t.id} task={t} onToggle={onToggle} onRemove={onRemove} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-text">This week</h2>
        <QuickAdd
          placeholder="Something for sometime this week..."
          accentClassName="focus:border-accent-week"
          onAdd={(title) => onAdd(title, { type: 'week', weekStart })}
        />
        <div className="flex flex-col gap-2">
          {weekTasks.length === 0 && <p className="text-sm text-muted">Nothing floating for this week yet.</p>}
          {weekTasks.map((t) => (
            <TaskItem key={t.id} task={t} onToggle={onToggle} onRemove={onRemove} />
          ))}
        </div>
      </section>
    </div>
  );
}
