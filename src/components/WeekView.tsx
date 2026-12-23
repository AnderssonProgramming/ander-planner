import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { formatWeekRangeLabel, fromISO, shiftWeek, startOfWeekISO, weekDays } from '../lib/dates';
import { dayProgress, tasksOnDay, weekCompletionRate } from '../lib/metrics';
import { usePlanner } from '../state/planner';
import QuickAdd from './QuickAdd';
import TaskList from './TaskList';
import { IconChevronLeft, IconChevronRight } from './icons';

export default function WeekView() {
  const { tasks, today } = usePlanner();
  const thisWeek = startOfWeekISO(new Date(`${today}T12:00:00`));
  const [weekStart, setWeekStart] = useState(thisWeek);
  const days = useMemo(() => weekDays(weekStart), [weekStart]);
  const floating = tasks.filter((t) => t.scheduling.type === 'week' && t.scheduling.weekStart === weekStart);
  const rate = weekCompletionRate(tasks, weekStart);
  const totals = days.reduce(
    (acc, d) => {
      const p = dayProgress(tasks, d);
      return { done: acc.done + p.done, total: acc.total + p.total };
    },
    { done: 0, total: 0 }
  );

  return (
    <div className="view">
      <header className="viewhead">
        <div>
          <p className="eyebrow">{weekStart === thisWeek ? 'This week' : weekStart < thisWeek ? 'Past week' : 'Upcoming week'}</p>
          <h1 className="display display--sm">{formatWeekRangeLabel(weekStart)}</h1>
          <p className="lede">
            {totals.total === 0
              ? 'Nothing scheduled. Drag tasks onto a day, or add them right in the column.'
              : `${totals.done} of ${totals.total} tasks done${rate !== null ? ` · ${Math.round(rate * 100)}% of planned days fully done` : ''}.`}
          </p>
        </div>
        <div className="pager">
          <button type="button" className="icon-btn icon-btn--lg" aria-label="Previous week" onClick={() => setWeekStart((w) => shiftWeek(w, -1))}>
            <IconChevronLeft />
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setWeekStart(thisWeek)} disabled={weekStart === thisWeek}>
            This week
          </button>
          <button type="button" className="icon-btn icon-btn--lg" aria-label="Next week" onClick={() => setWeekStart((w) => shiftWeek(w, 1))}>
            <IconChevronRight />
          </button>
        </div>
      </header>

      <div className="progressbar" role="progressbar" aria-label="Week progress" aria-valuemin={0} aria-valuemax={totals.total} aria-valuenow={totals.done}>
        <span style={{ width: `${totals.total ? (totals.done / totals.total) * 100 : 0}%` }} />
      </div>

      <section className="panel panel--week" aria-labelledby="float-h">
        <header className="panel__head">
          <h2 id="float-h" className="panel__title">
            Anytime this week <span className="count">{floating.length}</span>
          </h2>
          <span className="panel__hint">Drag onto a day to commit</span>
        </header>
        <QuickAdd tone="week" label="Add a task for anytime this week" placeholder="No fixed day…" defaultSchedule={{ type: 'week', weekStart }} />
        <TaskList tasks={floating} dropTo={{ type: 'week', weekStart }} className="tasklist--wrap" />
      </section>

      <div className="weekgrid">
        {days.map((day) => {
          const list = tasksOnDay(tasks, day);
          const p = dayProgress(tasks, day);
          const isToday = day === today;
          const past = day < today;
          return (
            <section
              key={day}
              className={`daycol ${isToday ? 'daycol--today' : ''} ${past ? 'daycol--past' : ''} ${p.total && p.done === p.total ? 'daycol--done' : ''}`}
              aria-label={format(fromISO(day), 'EEEE, MMMM d')}
            >
              <header className="daycol__head">
                <span className="daycol__dow">{format(fromISO(day), 'EEE')}</span>
                <span className="daycol__num">{format(fromISO(day), 'd')}</span>
                {isToday && <span className="daycol__badge">Today</span>}
              </header>
              <div className="daycol__bar">
                <span style={{ width: `${p.total ? (p.done / p.total) * 100 : 0}%` }} />
              </div>
              <TaskList tasks={list} dropTo={{ type: 'day', date: day }} compact className="daycol__list" />
              <QuickAdd compact label={`Add a task on ${format(fromISO(day), 'EEEE')}`} placeholder="Add" defaultSchedule={{ type: 'day', date: day }} />
            </section>
          );
        })}
      </div>
    </div>
  );
}
