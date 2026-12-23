import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { TASK_MIME } from '../hooks/useDrop';
import { addDaysISO } from '../lib/dates';
import { scheduleLabel } from '../lib/labels';
import { usePlanner } from '../state/planner';
import type { Task } from '../types';
import { IconArrowRight, IconCheck, IconTrash } from './icons';

interface TaskItemProps {
  task: Task;
  compact?: boolean;
  /** Show when it's planned (lists that mix days, like Overdue). */
  showWhen?: boolean;
}

export default function TaskItem({ task, compact = false, showWhen = false }: TaskItemProps) {
  const { toggleComplete, updateTask, moveTask, deleteWithUndo, today, notify } = usePlanner();
  const done = Boolean(task.completedAt);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const [burst, setBurst] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) input.current?.select();
  }, [editing]);

  function commit() {
    const title = draft.trim();
    if (title && title !== task.title) updateTask(task.id, { title });
    else setDraft(task.title);
    setEditing(false);
  }

  function onEditKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') commit();
    if (e.key === 'Escape') {
      setDraft(task.title);
      setEditing(false);
    }
  }

  function toggle() {
    if (!done) setBurst(true);
    toggleComplete(task.id);
  }

  const tomorrow = addDaysISO(today, 1);
  const isTomorrow = task.scheduling.type === 'day' && task.scheduling.date === tomorrow;

  return (
    <div
      className={`task group ${compact ? 'task--compact' : ''} ${done ? 'task--done' : ''}`}
      data-priority={task.priority ?? 'normal'}
      draggable={!editing}
      onDragStart={(e) => {
        e.dataTransfer.setData(TASK_MIME, task.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
    >
      <button
        type="button"
        onClick={toggle}
        aria-pressed={done}
        aria-label={`${done ? 'Mark not done' : 'Mark done'}: ${task.title}`}
        className={`check ${burst ? 'check--burst' : ''}`}
        onAnimationEnd={() => setBurst(false)}
      >
        <IconCheck size={compact ? 11 : 13} strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        {editing ? (
          <input
            ref={input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={onEditKey}
            aria-label="Task title"
            className="task__edit"
          />
        ) : (
          <button
            type="button"
            className="task__title"
            onDoubleClick={() => setEditing(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'F2') setEditing(true);
            }}
            title="Double-click or press Enter to rename"
          >
            {task.title}
          </button>
        )}
        {(task.tag || task.priority === 'high' || showWhen) && !compact && (
          <div className="task__meta">
            {task.priority === 'high' && <span className="chip chip--high">High</span>}
            {task.tag && <span className="chip">#{task.tag}</span>}
            {showWhen && <span className="chip chip--when">{scheduleLabel(task.scheduling, today)}</span>}
          </div>
        )}
      </div>

      <div className="task__actions">
        {!done && !isTomorrow && !compact && (
          <button
            type="button"
            className="icon-btn"
            aria-label={`Move to tomorrow: ${task.title}`}
            title="Tomorrow"
            onClick={() => {
              const from = task.scheduling;
              moveTask(task.id, { type: 'day', date: tomorrow });
              notify(`Moved to tomorrow`, { label: 'Undo', run: () => moveTask(task.id, from) });
            }}
          >
            <IconArrowRight size={15} />
          </button>
        )}
        <button
          type="button"
          className="icon-btn icon-btn--danger"
          aria-label={`Delete: ${task.title}`}
          title="Delete"
          onClick={() => deleteWithUndo(task)}
        >
          <IconTrash size={compact ? 13 : 15} />
        </button>
      </div>
    </div>
  );
}
