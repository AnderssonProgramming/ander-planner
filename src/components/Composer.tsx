import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { addDaysISO, monthOf, startOfWeekISO } from '../lib/dates';
import { scheduleLabel } from '../lib/labels';
import { parseQuickAdd } from '../lib/parse';
import { usePlanner } from '../state/planner';
import type { Priority, Schedule } from '../types';
import { IconSparkle } from './icons';

type Slot = 'today' | 'tomorrow' | 'week' | 'month';

/** The ⌘K / N composer: type naturally, see what will be created, press Enter. */
export default function Composer() {
  const { composerOpen, setComposerOpen, addTask, today, notify } = usePlanner();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const [slot, setSlot] = useState<Slot>('today');
  const [priority, setPriority] = useState<Priority>('normal');

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (composerOpen && !d.open) {
      d.showModal();
      requestAnimationFrame(() => input.current?.focus());
    }
    if (!composerOpen && d.open) d.close();
  }, [composerOpen]);

  const slots: Record<Slot, Schedule> = useMemo(
    () => ({
      today: { type: 'day', date: today },
      tomorrow: { type: 'day', date: addDaysISO(today, 1) },
      week: { type: 'week', weekStart: startOfWeekISO(new Date(`${today}T12:00:00`)) },
      month: { type: 'month', month: monthOf(today) },
    }),
    [today]
  );

  const parsed = value.trim() ? parseQuickAdd(value) : null;
  const scheduling = parsed?.scheduling ?? slots[slot];
  const finalPriority = parsed?.priority ?? priority;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!parsed) return;
    addTask({ title: parsed.title, scheduling, priority: finalPriority, tag: parsed.tag });
    notify(`Added to ${scheduleLabel(scheduling, today).toLowerCase()}`);
    setValue('');
    setPriority('normal');
    setComposerOpen(false);
  }

  return (
    <dialog
      ref={dialog}
      className="composer"
      aria-labelledby="composer-title"
      onClose={() => setComposerOpen(false)}
      onClick={(e) => {
        if (e.target === dialog.current) setComposerOpen(false);
      }}
    >
      <form onSubmit={submit} className="composer__panel">
        <h2 id="composer-title" className="sr-only">
          New task
        </h2>
        <div className="composer__input">
          <IconSparkle size={20} className="text-accent" />
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Call mom tomorrow !high #family"
            aria-label="New task"
            aria-describedby="composer-help"
            autoComplete="off"
          />
          <kbd>Enter</kbd>
        </div>

        <div className="composer__preview" aria-live="polite">
          {parsed ? (
            <>
              <span className="composer__title">{parsed.title}</span>
              <span className="chip chip--when">{scheduleLabel(scheduling, today)}</span>
              {finalPriority === 'high' && <span className="chip chip--high">High</span>}
              {finalPriority === 'low' && <span className="chip">Low</span>}
              {parsed.tag && <span className="chip">#{parsed.tag}</span>}
            </>
          ) : (
            <span className="text-muted">Type a task. Dates, priority and tags are understood as you write.</span>
          )}
        </div>

        <fieldset className="composer__row" disabled={Boolean(parsed?.scheduling)}>
          <legend className="composer__legend">When</legend>
          {(['today', 'tomorrow', 'week', 'month'] as Slot[]).map((s) => (
            <label key={s} className="seg">
              <input type="radio" name="slot" value={s} checked={slot === s} onChange={() => setSlot(s)} />
              <span>{s === 'week' ? 'This week' : s === 'month' ? 'This month' : s[0].toUpperCase() + s.slice(1)}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="composer__row" disabled={Boolean(parsed?.priority)}>
          <legend className="composer__legend">Priority</legend>
          {(['low', 'normal', 'high'] as Priority[]).map((p) => (
            <label key={p} className="seg">
              <input type="radio" name="priority" value={p} checked={priority === p} onChange={() => setPriority(p)} />
              <span>{p[0].toUpperCase() + p.slice(1)}</span>
            </label>
          ))}
        </fieldset>

        <p id="composer-help" className="composer__help">
          Try <code>tomorrow</code>, <code>fri</code>, <code>in 3 days</code>, <code>next week</code>, <code>this month</code>,{' '}
          <code>2027-01-15</code>, <code>mañana</code>, <code>!high</code>, <code>#gym</code>. <kbd>Esc</kbd> closes.
        </p>
      </form>
    </dialog>
  );
}
