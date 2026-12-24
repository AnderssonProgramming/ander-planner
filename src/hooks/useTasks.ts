import { useCallback, useEffect, useRef, useState } from 'react';
import { mergeRemote, stamp, type LocalState, type RemoteRow } from '../lib/merge';
import { loadTasks, parseTasks, saveTasks, STORAGE_KEY } from '../lib/storage';
import type { Priority, Schedule, Task } from '../types';

const DELETED_KEY = 'ander-planner:deleted';
const DIRTY_KEY = 'ander-planner:dirty';

function makeId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or a full quota: keep working in memory.
  }
}

export interface NewTask {
  title: string;
  scheduling: Schedule;
  priority?: Priority;
  tag?: string;
}

const now = () => new Date().toISOString();

export function useTasks() {
  const [state, setState] = useState<LocalState>(() => ({
    tasks: loadTasks(),
    deleted: readJSON<Record<string, string>>(DELETED_KEY, {}),
  }));
  // Ids changed here and not yet confirmed by the server. Survives reloads, so offline edits aren't lost.
  const dirty = useRef(new Set<string>(readJSON<string[]>(DIRTY_KEY, [])));
  const [dirtyVersion, setDirtyVersion] = useState(0);
  const latest = useRef(state);
  latest.current = state;

  useEffect(() => {
    saveTasks(state.tasks);
    writeJSON(DELETED_KEY, state.deleted);
  }, [state]);

  const markDirty = useCallback((ids: string[]) => {
    ids.forEach((id) => dirty.current.add(id));
    writeJSON(DIRTY_KEY, [...dirty.current]);
    setDirtyVersion((v) => v + 1);
  }, []);

  // Another tab changed the list: follow it.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setState((s) => ({ ...s, tasks: parseTasks(e.newValue) }));
      if (e.key === DELETED_KEY) setState((s) => ({ ...s, deleted: readJSON(DELETED_KEY, {}) }));
      if (e.key === DIRTY_KEY) dirty.current = new Set(readJSON<string[]>(DIRTY_KEY, []));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const patchTasks = useCallback(
    (ids: string[], patch: (t: Task) => Partial<Task>) => {
      const set = new Set(ids);
      const at = now();
      setState((s) => ({ ...s, tasks: s.tasks.map((t) => (set.has(t.id) ? { ...t, ...patch(t), updatedAt: at } : t)) }));
      markDirty(ids);
    },
    [markDirty]
  );

  const addTask = useCallback(
    (input: NewTask): Task | null => {
      const title = input.title.trim();
      if (!title) return null;
      const at = now();
      const task: Task = {
        id: makeId(),
        title,
        createdAt: at,
        updatedAt: at,
        scheduling: input.scheduling,
        ...(input.priority && input.priority !== 'normal' ? { priority: input.priority } : {}),
        ...(input.tag ? { tag: input.tag } : {}),
      };
      setState((s) => ({ ...s, tasks: [...s.tasks, task] }));
      markDirty([task.id]);
      return task;
    },
    [markDirty]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<Omit<Task, 'id'>>) => patchTasks([id], () => patch),
    [patchTasks]
  );

  const toggleComplete = useCallback(
    (id: string) => patchTasks([id], (t) => ({ completedAt: t.completedAt ? undefined : now() })),
    [patchTasks]
  );

  const moveTask = useCallback((id: string, scheduling: Schedule) => patchTasks([id], () => ({ scheduling })), [patchTasks]);

  const moveMany = useCallback((ids: string[], scheduling: Schedule) => patchTasks(ids, () => ({ scheduling })), [patchTasks]);

  const removeTask = useCallback(
    (id: string) => {
      const at = now();
      setState((s) => ({ tasks: s.tasks.filter((t) => t.id !== id), deleted: { ...s.deleted, [id]: at } }));
      markDirty([id]);
    },
    [markDirty]
  );

  /** Puts a removed task back (undo). It counts as a fresh change, so it wins over the deletion everywhere. */
  const restoreTask = useCallback(
    (task: Task) => {
      setState((s) => {
        if (s.tasks.some((t) => t.id === task.id)) return s;
        const { [task.id]: _gone, ...deleted } = s.deleted;
        void _gone;
        return { tasks: [...s.tasks, { ...task, updatedAt: now() }], deleted };
      });
      markDirty([task.id]);
    },
    [markDirty]
  );

  // ── Sync plumbing ─────────────────────────────────────────────────────────

  const applyRemote = useCallback((rows: RemoteRow[]) => {
    if (rows.length) setState((s) => mergeRemote(s, rows));
  }, []);

  /** Queues every task and deletion on this device for upload (first sign-in here). */
  const markAllDirty = useCallback(() => {
    const s = latest.current;
    markDirty([...s.tasks.map((t) => t.id), ...Object.keys(s.deleted)]);
  }, [markDirty]);

  const pendingIds = useCallback(() => [...dirty.current], []);

  /** Forgets ids the server confirmed, unless they changed again while the upload was in flight. */
  const confirmSynced = useCallback((sent: { id: string; updated_at: string }[]) => {
    const s = latest.current;
    for (const row of sent) {
      const task = s.tasks.find((t) => t.id === row.id);
      const current = task ? stamp(task) : s.deleted[row.id];
      if (current === row.updated_at) dirty.current.delete(row.id);
    }
    writeJSON(DIRTY_KEY, [...dirty.current]);
  }, []);

  const getState = useCallback(() => latest.current, []);

  return {
    tasks: state.tasks,
    addTask,
    updateTask,
    toggleComplete,
    moveTask,
    moveMany,
    removeTask,
    restoreTask,
    sync: { applyRemote, markAllDirty, pendingIds, confirmSynced, getState, dirtyVersion },
  };
}

export type TaskStore = ReturnType<typeof useTasks>;
