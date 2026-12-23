import { lazy, useMemo, useState } from 'react';
import { format } from 'date-fns';
import { formatMonthLabel, fromISO, monthGrid, monthOf, shiftMonth } from '../lib/dates';
import { dayProgress, tasksOnDay } from '../lib/metrics';
import { usePlanner } from '../state/planner';
import Stage from '../three/Stage';
import { PALETTES } from '../three/palette';
import type { SkylineCell } from '../three/MonthSkyline';
import type { Theme } from '../hooks/useTheme';
import { useDrop } from '../hooks/useDrop';
import QuickAdd from './QuickAdd';
import TaskList from './TaskList';
import { IconChevronLeft, IconChevronRight } from './icons';

const MonthSkyline = lazy(() => import('../three/MonthSkyline'));
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function DayCell({ cell, selected, hovered, onSelect, onHover }: { cell: SkylineCell; selected: boolean; hovered: boolean; onSelect: () => void; onHover: (h: boolean) => void }) {
  const { moveTask } = usePlanner();
  const { over, props } = useDrop((id) => moveTask(id, { type: 'day', date: cell.date }));
  const ratio = cell.total ? cell.done / cell.total : 0;
  return (
    <button
      type="button"
      {...props}
      onClick={onSelect}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      aria-pressed={selected}
      aria-label={`${format(fromISO(cell.date), 'EEEE, MMMM d')}: ${cell.total ? `${cell.done} of ${cell.total} done` : 'no tasks'}`}
      className={`mcell ${cell.inMonth ? '' : 'mcell--out'} ${cell.today ? 'mcell--today' : ''} ${selected ? 'mcell--sel' : ''} ${hovered ? 'mcell--hover' : ''} ${over ? 'mcell--over' : ''}`}
      style={{ ['--ratio' as string]: ratio }}
    >
      <span className="mcell__num">{format(fromISO(cell.date), 'd')}</span>
      {cell.total > 0 && (
        <span className={`mcell__dots ${cell.done === cell.total ? 'mcell__dots--done' : ''}`}>
          {cell.done}/{cell.total}
        </span>
      )}
    </button>
  );
}

export default function MonthView({ theme }: { theme: Theme }) {
  const { tasks, today } = usePlanner();
  const [month, setMonth] = useState(monthOf(today));
  const [selected, setSelected] = useState<string>(today);
  const [hovered, setHovered] = useState<string | null>(null);

  const cells: SkylineCell[] = useMemo(
    () =>
      monthGrid(month).map((date) => {
        const p = dayProgress(tasks, date);
        return { date, ...p, inMonth: monthOf(date) === month, today: date === today };
      }),
    [tasks, month, today]
  );

  const inMonth = cells.filter((c) => c.inMonth);
  const planned = inMonth.reduce((n, c) => n + c.total, 0);
  const finished = inMonth.reduce((n, c) => n + c.done, 0);
  const perfect = inMonth.filter((c) => c.total && c.done === c.total).length;
  const goals = tasks.filter((t) => t.scheduling.type === 'month' && t.scheduling.month === month);
  const selectedTasks = tasksOnDay(tasks, selected);

  const go = (delta: number) => {
    const next = shiftMonth(month, delta);
    setMonth(next);
    setSelected(next === monthOf(today) ? today : `${next}-01`);
  };

  return (
    <div className="view">
      <header className="viewhead">
        <div>
          <p className="eyebrow">Month skyline</p>
          <h1 className="display display--sm">{formatMonthLabel(month)}</h1>
          <p className="lede">
            {planned === 0
              ? 'Every column is a day. Plan a few and watch the skyline grow.'
              : `${finished} of ${planned} tasks done · ${perfect} perfect ${perfect === 1 ? 'day' : 'days'}.`}
          </p>
        </div>
        <div className="pager">
          <button type="button" className="icon-btn icon-btn--lg" aria-label="Previous month" onClick={() => go(-1)}>
            <IconChevronLeft />
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            disabled={month === monthOf(today)}
            onClick={() => {
              setMonth(monthOf(today));
              setSelected(today);
            }}
          >
            This month
          </button>
          <button type="button" className="icon-btn icon-btn--lg" aria-label="Next month" onClick={() => go(1)}>
            <IconChevronRight />
          </button>
        </div>
      </header>

      <Stage className="skyline" fallback={null}>
        {(animate) => (
          <MonthSkyline
            cells={cells}
            selected={selected}
            hovered={hovered}
            onSelect={setSelected}
            onHover={setHovered}
            animate={animate}
            palette={PALETTES[theme]}
          />
        )}
      </Stage>
      <div className="legend" aria-hidden="true">
        <span><i className="sw sw--idle" /> Free</span>
        <span><i className="sw sw--open" /> Planned</span>
        <span><i className="sw sw--part" /> In progress</span>
        <span><i className="sw sw--done" /> All done</span>
        <span className="text-muted">Height = number of tasks</span>
      </div>

      <div className="monthlayout">
        <section className="panel" aria-label="Calendar">
          <div className="mgrid" role="group" aria-label={formatMonthLabel(month)}>
            {DOW.map((d) => (
              <span key={d} className="mgrid__dow" aria-hidden="true">
                {d}
              </span>
            ))}
            {cells.map((c) => (
              <DayCell
                key={c.date}
                cell={c}
                selected={c.date === selected}
                hovered={c.date === hovered}
                onSelect={() => setSelected(c.date)}
                onHover={(h) => setHovered(h ? c.date : null)}
              />
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-5">
          <section className="panel" aria-labelledby="sel-h">
            <header className="panel__head">
              <h2 id="sel-h" className="panel__title">
                {format(fromISO(selected), 'EEEE, MMM d')} <span className="count">{selectedTasks.length}</span>
              </h2>
            </header>
            <QuickAdd key={selected} label={`Add a task on ${format(fromISO(selected), 'MMMM d')}`} placeholder="Add to this day…" defaultSchedule={{ type: 'day', date: selected }} />
            <TaskList tasks={selectedTasks} dropTo={{ type: 'day', date: selected }} empty={<p className="empty">Free day.</p>} />
          </section>
          <section className="panel panel--month" aria-labelledby="goals-h">
            <header className="panel__head">
              <h2 id="goals-h" className="panel__title">
                Goals for {format(fromISO(`${month}-01`), 'MMMM')} <span className="count">{goals.length}</span>
              </h2>
            </header>
            <QuickAdd tone="month" label="Add a goal for this month" placeholder="Something for this month…" defaultSchedule={{ type: 'month', month }} />
            <TaskList tasks={goals} dropTo={{ type: 'month', month }} empty={<p className="empty">No goals yet. Drag one onto a day once you know when.</p>} />
          </section>
        </div>
      </div>
    </div>
  );
}
