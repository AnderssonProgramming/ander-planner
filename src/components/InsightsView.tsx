import { format } from 'date-fns';
import { addDaysISO, fromISO, shiftWeek, startOfWeekISO, weekDays } from '../lib/dates';
import { bestStreak, currentStreak, dayProgress, weekCompletionRate, weeklyTrend } from '../lib/metrics';
import { usePlanner } from '../state/planner';
import { IconFlame } from './icons';

function pct(rate: number | null): string {
  return rate === null ? '—' : `${Math.round(rate * 100)}%`;
}

function Tile({ label, value, hint, accent = false }: { label: string; value: React.ReactNode; hint?: string; accent?: boolean }) {
  return (
    <div className={`tile ${accent ? 'tile--accent' : ''}`}>
      <span className="tile__label">{label}</span>
      <span className="tile__value">{value}</span>
      {hint && <span className="tile__hint">{hint}</span>}
    </div>
  );
}

export default function InsightsView() {
  const { tasks, today } = usePlanner();
  const weekStart = startOfWeekISO(new Date(`${today}T12:00:00`));
  const todayP = dayProgress(tasks, today);
  const streak = currentStreak(tasks, today);
  const best = bestStreak(tasks);
  const weekRate = weekCompletionRate(tasks, weekStart);
  const trend = weeklyTrend(tasks, weekStart, 8);

  const last30 = Array.from({ length: 30 }, (_, i) => addDaysISO(today, -i));
  const done30 = tasks.filter((t) => t.completedAt && t.completedAt.slice(0, 10) >= last30[29]).length;

  // 18-week heatmap, Monday rows.
  const heatStart = shiftWeek(weekStart, -17);
  const heatWeeks = Array.from({ length: 18 }, (_, w) => weekDays(shiftWeek(heatStart, w)));

  // Which weekday gets the most done.
  const byDow = Array.from({ length: 7 }, () => ({ done: 0, total: 0 }));
  tasks.forEach((t) => {
    if (t.scheduling.type !== 'day') return;
    const i = (fromISO(t.scheduling.date).getDay() + 6) % 7;
    byDow[i].total += 1;
    if (t.completedAt) byDow[i].done += 1;
  });
  const maxDow = Math.max(1, ...byDow.map((d) => d.total));

  const tags = new Map<string, { done: number; total: number }>();
  tasks.forEach((t) => {
    if (!t.tag) return;
    const v = tags.get(t.tag) ?? { done: 0, total: 0 };
    v.total += 1;
    if (t.completedAt) v.done += 1;
    tags.set(t.tag, v);
  });
  const topTags = [...tags.entries()].sort((a, b) => b[1].total - a[1].total).slice(0, 6);

  return (
    <div className="view">
      <header className="viewhead">
        <div>
          <p className="eyebrow">Insights</p>
          <h1 className="display display--sm">How you’re doing</h1>
          <p className="lede">A day counts as fulfilled only when every task on it is done. Honest, not harsh.</p>
        </div>
      </header>

      <div className="tiles">
        <Tile label="Today" value={todayP.total ? `${todayP.done}/${todayP.total}` : '—'} hint={todayP.total && todayP.done === todayP.total ? 'Fulfilled' : 'tasks done'} accent={Boolean(todayP.total && todayP.done === todayP.total)} />
        <Tile label="This week" value={pct(weekRate)} hint="planned days fully done" />
        <Tile
          label="Streak"
          value={
            <>
              <IconFlame size={22} className={streak ? 'text-accent' : 'text-muted'} /> {streak}
            </>
          }
          hint={`best ever: ${best}`}
          accent={streak > 0 && streak >= best}
        />
        <Tile label="Last 30 days" value={done30} hint="tasks completed" />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="panel lg:col-span-3" aria-labelledby="trend-h">
          <header className="panel__head">
            <h2 id="trend-h" className="panel__title">Last 8 weeks</h2>
            <span className="panel__hint">% of planned days fully done</span>
          </header>
          <div className="bars" role="list">
            {trend.map((p) => (
              <div key={p.weekStart} className="bars__col" role="listitem" aria-label={`Week of ${format(fromISO(p.weekStart), 'MMM d')}: ${p.rate === null ? 'no tasks' : pct(p.rate)}`}>
                <span className="bars__value">{p.rate === null ? '' : pct(p.rate)}</span>
                <div className="bars__track">
                  <span className={`bars__fill ${p.rate === null ? 'bars__fill--empty' : ''}`} style={{ height: `${p.rate === null ? 3 : Math.max(4, p.rate * 100)}%` }} />
                </div>
                <span className="bars__label">{format(fromISO(p.weekStart), 'MMM d')}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel lg:col-span-2" aria-labelledby="dow-h">
          <header className="panel__head">
            <h2 id="dow-h" className="panel__title">By weekday</h2>
            <span className="panel__hint">done of planned</span>
          </header>
          <ul className="dow">
            {byDow.map((d, i) => (
              <li key={i}>
                <span className="dow__name">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</span>
                <span className="dow__track">
                  <span className="dow__total" style={{ width: `${(d.total / maxDow) * 100}%` }} />
                  <span className="dow__done" style={{ width: `${(d.done / maxDow) * 100}%` }} />
                </span>
                <span className="dow__num">
                  {d.done}/{d.total}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="panel" aria-labelledby="heat-h">
        <header className="panel__head">
          <h2 id="heat-h" className="panel__title">18 weeks</h2>
          <span className="panel__hint">each square is a day</span>
        </header>
        <div className="heat" role="img" aria-label="Daily completion over the last 18 weeks">
          {heatWeeks.map((week) => (
            <div key={week[0]} className="heat__col">
              {week.map((d) => {
                const p = dayProgress(tasks, d);
                const level = d > today ? -1 : p.total === 0 ? 0 : p.done === p.total ? 4 : Math.ceil((p.done / p.total) * 3);
                return <span key={d} className="heat__cell" data-level={level} title={`${format(fromISO(d), 'EEE, MMM d')}: ${p.total ? `${p.done}/${p.total}` : 'no tasks'}`} />;
              })}
            </div>
          ))}
        </div>
        <div className="heat__legend" aria-hidden="true">
          Less <span className="heat__cell" data-level="0" /> <span className="heat__cell" data-level="1" /> <span className="heat__cell" data-level="2" /> <span className="heat__cell" data-level="3" /> <span className="heat__cell" data-level="4" /> All done
        </div>
      </section>

      {topTags.length > 0 && (
        <section className="panel" aria-labelledby="tags-h">
          <header className="panel__head">
            <h2 id="tags-h" className="panel__title">Tags</h2>
          </header>
          <ul className="tags">
            {topTags.map(([tag, v]) => (
              <li key={tag} className="tags__item">
                <span className="chip">#{tag}</span>
                <span className="tags__num">
                  {v.done}/{v.total} done
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
