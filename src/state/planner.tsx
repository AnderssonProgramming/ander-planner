import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { todayISO } from '../lib/dates';
import { TaskStore, useTasks } from '../hooks/useTasks';
import type { Task } from '../types';
import { SyncState, useSync } from './useSync';

export interface Toast {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
}

interface Planner extends Omit<TaskStore, 'sync'> {
  account: SyncState;
  today: string;
  toast: Toast | null;
  notify: (message: string, action?: Toast['action']) => void;
  dismissToast: () => void;
  /** Removes a task and offers to undo it. */
  deleteWithUndo: (task: Task) => void;
  openComposer: () => void;
  composerOpen: boolean;
  setComposerOpen: (open: boolean) => void;
}

const Ctx = createContext<Planner | null>(null);

/** Today's ISO date, refreshed when the clock passes midnight. */
function useToday(): string {
  const [today, setToday] = useState(todayISO);
  useEffect(() => {
    const id = window.setInterval(() => setToday(todayISO()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return today;
}

export function PlannerProvider({ children }: { children: ReactNode }) {
  const { sync, ...store } = useTasks();
  const account = useSync(sync);
  const today = useToday();
  const [toast, setToast] = useState<Toast | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const seq = useRef(0);

  const notify = useCallback((message: string, action?: Toast['action']) => {
    seq.current += 1;
    setToast({ id: seq.current, message, action });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  const { removeTask, restoreTask } = store;
  const deleteWithUndo = useCallback(
    (task: Task) => {
      removeTask(task.id);
      notify(`Deleted “${task.title}”`, { label: 'Undo', run: () => restoreTask(task) });
    },
    [removeTask, restoreTask, notify]
  );

  const openComposer = useCallback(() => setComposerOpen(true), []);

  const value = useMemo<Planner>(
    () => ({ ...store, account, today, toast, notify, dismissToast, deleteWithUndo, openComposer, composerOpen, setComposerOpen }),
    [store, account, today, toast, notify, dismissToast, deleteWithUndo, openComposer, composerOpen]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePlanner(): Planner {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('usePlanner outside PlannerProvider');
  return ctx;
}
