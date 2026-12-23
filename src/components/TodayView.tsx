import { lazy, useMemo, useState } from 'react';
import { formatLongDate, monthOf, startOfWeekISO } from '../lib/dates';
import { currentStreak, dayProgress, overdueTasks, tasksOnDay } from '../lib/metrics';
import { usePlanner } from '../state/planner';
import Stage from '../three/Stage';
import { PALETTES } from '../three/palette';
import type { Theme } from '../hooks/useTheme';
import ProgressRing from './ProgressRing';
import QuickAdd from './QuickAdd';
import TaskList from './TaskList';
import { IconFlame } from './icons';

const DayOrb = lazy(() => import('../three/DayOrb'));

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 19) return 'Good afternoon';
  return 'Good evening';
}

function headline(done: number, total: number): string {
  if (total === 0) return 'A clean slate. What matters today?';
  if (done === total) return 'Everything done. Enjoy the rest of your day.';
  const left = total - done;
  return `${left} ${left === 1 ? 'thing' : 'things'} left${done ? `, ${done} already done` : ''}.`;
}

export default function TodayView({ theme }: { theme: Theme }) {
  const { tasks, today, moveMany, notify } = usePlanner();
  const [showAllOverdue, setShowAllOverdue] = useState(false);
  const weekStart = startOfWeekISO(new Date(`${today}T12:00:00`));
  const month = monthOf(today);

  const todays = tasksOnDay(tasks, today);
  const { done, total } = dayProgress(tasks, today);
  const progress = total ? done / total : 0;
  const streak = currentStreak(tasks, today);
  const overdue = overdueTasks(tasks, today);
  const weekTasks = tasks.filter((t) => t.scheduling.type === 'week' && t.scheduling.weekStart === weekStart);
  const monthTasks = tasks.filter((t) => t.scheduling.type === 'month' && t.scheduling.month === month);

  const orbTasks = useMemo(
    () => todays.map((t) => ({ id: t.id, done: Boolean(t.completedAt), high: t.priority === 'high' })),
    [todays]
  );

  return (
    <div className="view">
      <section className="hero">
        <div className="hero__copy">
          <p className="eyebrow">{formatLongDate(today)}</p>
          <h1 className="display">
            {greeting()}, <span className="text-gradient">Ander</span>.
          </h1>
          <p className="lede">{headline(done, total)}</p>
          <div className="hero__stats">
            <div className="metric">
              <span className="metric__value">{Math.round(progress * 100)}%</span>
              <span className="metric__label">of today</span>
            </div>
            <div className="metric">
              <span className="metric__value">
                {done}/{total}
              </span>
              <span className="metric__label">tasks done</span>
            </div>
            <div className="metric">
              <span className="metric__value">
                <IconFlame size={20} className={streak ? 'text-accent' : 'text-muted'} /> {streak}
              </span>
              <span className="metric__label">day streak</span>
            </div>
          </div>
          <QuickAdd
            label="Add a task for today"
            placeholder="Add a task… try “gym fri #health” or “report !high”"
            defaultSchedule={{ type: 'day', date: today }}
          />
        </div>
        <Stage
          className="hero__stage"
          fallback={<ProgressRing value={progress} label={`${Math.round(progress * 100)}%`} />}
        >
          {(animate) => <DayOrb tasks={orbTasks} progress={progress} animate={animate} palette={PALETTES[theme]} />}
        </Stage>
      </section>

      <section className="panel" aria-labelledby="today-h">
        <header className="panel__head">
          <h2 id="today-h" className="panel__title">
            Today <span className="count">{total}</span>
          </h2>
          <span className="panel__hint">Drag tasks here · double-click to rename</span>
        </header>
        <TaskList
          tasks={todays}
          dropTo={{ type: 'day', date: today }}
          empty={<p className="empty">Nothing planned yet. Add whatever is on your mind above.</p>}
        />
      </section>

      {overdue.length > 0 && (
        <section className="panel panel--warn" aria-labelledby="overdue-h">
          <header className="panel__head">
            <h2 id="overdue-h" className="panel__title">
              Carried over <span className="count">{overdue.length}</span>
            </h2>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                moveMany(
                  overdue.map((t) => t.id),
                  { type: 'day', date: today }
                );
                notify(`Moved ${overdue.length} ${overdue.length === 1 ? 'task' : 'tasks'} to today`);
              }}
            >
              Move all to today
            </button>
          </header>
          <TaskList tasks={showAllOverdue ? overdue : overdue.slice(0, 3)} showWhen />
          {overdue.length > 3 && (
            <button type="button" className="more" aria-expanded={showAllOverdue} onClick={() => setShowAllOverdue((v) => !v)}>
              {showAllOverdue ? 'Show fewer' : `Show ${overdue.length - 3} more`}
            </button>
          )}
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel panel--week" aria-labelledby="week-h">
          <header className="panel__head">
            <h2 id="week-h" className="panel__title">
              Sometime this week <span className="count">{weekTasks.length}</span>
            </h2>
          </header>
          <QuickAdd
            tone="week"
            label="Add a task for this week"
            placeholder="No fixed day…"
            defaultSchedule={{ type: 'week', weekStart }}
          />
          <TaskList
            tasks={weekTasks}
            dropTo={{ type: 'week', weekStart }}
            empty={<p className="empty">Nothing floating this week.</p>}
          />
        </section>
        <section className="panel panel--month" aria-labelledby="month-h">
          <header className="panel__head">
            <h2 id="month-h" className="panel__title">
              Sometime this month <span className="count">{monthTasks.length}</span>
            </h2>
          </header>
          <QuickAdd
            tone="month"
            label="Add a task for this month"
            placeholder="Bigger things, no rush…"
            defaultSchedule={{ type: 'month', month }}
          />
          <TaskList
            tasks={monthTasks}
            dropTo={{ type: 'month', month }}
            empty={<p className="empty">No monthly goals yet.</p>}
          />
        </section>
      </div>
    </div>
  );
}
