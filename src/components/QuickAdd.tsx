import { FormEvent, forwardRef, useMemo, useState } from 'react';
import { scheduleLabel } from '../lib/labels';
import { parseQuickAdd } from '../lib/parse';
import { usePlanner } from '../state/planner';
import type { Schedule } from '../types';
import { IconPlus } from './icons';

interface QuickAddProps {
  placeholder: string;
  /** Where a task goes when the text doesn't name a time. */
  defaultSchedule: Schedule;
  compact?: boolean;
  label: string;
  tone?: 'day' | 'week' | 'month';
  onAdded?: () => void;
}

/** One line in, one task out. Understands "tomorrow", "fri", "next week", "!high", "#tag". */
const QuickAdd = forwardRef<HTMLInputElement, QuickAddProps>(function QuickAdd(
  { placeholder, defaultSchedule, compact = false, label, tone = 'day', onAdded },
  ref
) {
  const { addTask, notify, today } = usePlanner();
  const [value, setValue] = useState('');
  const parsed = useMemo(() => (value.trim() ? parseQuickAdd(value) : null), [value]);
  const hasExtras = parsed && (parsed.scheduling || parsed.priority || parsed.tag);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!parsed) return;
    const scheduling = parsed.scheduling ?? defaultSchedule;
    const task = addTask({ title: parsed.title, scheduling, priority: parsed.priority, tag: parsed.tag });
    if (task && parsed.scheduling) notify(`Added to ${scheduleLabel(scheduling, today).toLowerCase()}`);
    setValue('');
    onAdded?.();
  }

  return (
    <form onSubmit={submit} className={`quickadd quickadd--${tone} ${compact ? 'quickadd--compact' : ''}`}>
      <div className="quickadd__row">
        <IconPlus size={compact ? 14 : 18} className="quickadd__icon" />
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          enterKeyHint="done"
          className="quickadd__input"
        />
        {!compact && (
          <button type="submit" className="btn btn--primary btn--sm" disabled={!parsed}>
            Add
          </button>
        )}
      </div>
      {!compact && hasExtras && (
        <div className="quickadd__preview" aria-live="polite">
          {parsed.scheduling && <span className="chip chip--when">{scheduleLabel(parsed.scheduling, today)}</span>}
          {parsed.priority === 'high' && <span className="chip chip--high">High priority</span>}
          {parsed.priority === 'low' && <span className="chip">Low priority</span>}
          {parsed.tag && <span className="chip">#{parsed.tag}</span>}
          <span className="quickadd__title">“{parsed.title}”</span>
        </div>
      )}
    </form>
  );
});

export default QuickAdd;
