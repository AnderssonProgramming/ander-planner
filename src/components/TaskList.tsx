import { ReactNode } from 'react';
import { useDrop } from '../hooks/useDrop';
import type { Schedule, Task } from '../types';
import TaskItem from './TaskItem';
import { usePlanner } from '../state/planner';

interface TaskListProps {
  tasks: Task[];
  /** Dropping a task here moves it to this schedule. */
  dropTo?: Schedule;
  empty?: ReactNode;
  compact?: boolean;
  showWhen?: boolean;
  className?: string;
}

/** Open tasks first (high priority on top), then done ones. */
export function sortTasks(tasks: Task[]): Task[] {
  const rank = (t: Task) => (t.completedAt ? 3 : t.priority === 'high' ? 0 : t.priority === 'low' ? 2 : 1);
  return [...tasks].sort((a, b) => rank(a) - rank(b) || a.createdAt.localeCompare(b.createdAt));
}

export default function TaskList({ tasks, dropTo, empty, compact, showWhen, className = '' }: TaskListProps) {
  const { moveTask } = usePlanner();
  const { over, props } = useDrop((id) => dropTo && moveTask(id, dropTo));
  return (
    <div {...(dropTo ? props : {})} className={`tasklist ${over ? 'tasklist--over' : ''} ${className}`}>
      {tasks.length === 0 && empty}
      {sortTasks(tasks).map((t) => (
        <TaskItem key={t.id} task={t} compact={compact} showWhen={showWhen} />
      ))}
    </div>
  );
}
