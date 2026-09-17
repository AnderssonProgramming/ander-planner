import type { Task } from '../types';

interface TaskItemProps {
  task: Task;
  compact?: boolean;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

export default function TaskItem({ task, compact = false, onToggle, onRemove }: TaskItemProps) {
  const done = Boolean(task.completedAt);

  return (
    <div
      className={`group flex min-w-0 items-center rounded-lg border border-border bg-surface ${
        compact ? 'gap-2 px-2 py-1.5' : 'gap-3 px-3 py-2.5'
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-label={done ? 'Mark as not done' : 'Mark as done'}
        className={`flex shrink-0 items-center justify-center rounded-full border transition-colors ${
          compact ? 'h-4 w-4' : 'h-5 w-5'
        } ${done ? 'border-accent bg-accent' : 'border-border bg-transparent'}`}
      >
        {done && (
          <svg viewBox="0 0 16 16" className="h-3 w-3 fill-none stroke-white stroke-[2.5]">
            <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      <span
        className={`min-w-0 flex-1 truncate ${compact ? 'text-xs' : 'text-sm'} ${
          done ? 'text-muted line-through' : 'text-text'
        }`}
      >
        {task.title}
      </span>
      <button
        type="button"
        onClick={() => onRemove(task.id)}
        aria-label="Remove task"
        className="shrink-0 text-muted opacity-0 transition-opacity hover:text-text group-hover:opacity-100"
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4 fill-none stroke-current stroke-[1.5]">
          <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
