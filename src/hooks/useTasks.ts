import { useCallback, useEffect, useState } from 'react';
import { loadTasks, saveTasks, STORAGE_KEY, parseTasks } from '../lib/storage';
import type { Priority, Schedule, Task } from '../types';

function makeId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export interface NewTask {
  title: string;
  scheduling: Schedule;
  priority?: Priority;
  tag?: string;
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  // Another tab changed the list: follow it.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setTasks(parseTasks(e.newValue));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addTask = useCallback((input: NewTask): Task | null => {
    const title = input.title.trim();
    if (!title) return null;
    const task: Task = {
      id: makeId(),
      title,
      createdAt: new Date().toISOString(),
      scheduling: input.scheduling,
      ...(input.priority && input.priority !== 'normal' ? { priority: input.priority } : {}),
      ...(input.tag ? { tag: input.tag } : {}),
    };
    setTasks((prev) => [...prev, task]);
    return task;
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Omit<Task, 'id'>>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completedAt: t.completedAt ? undefined : new Date().toISOString() } : t))
    );
  }, []);

  const moveTask = useCallback((id: string, scheduling: Schedule) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, scheduling } : t)));
  }, []);

  const moveMany = useCallback((ids: string[], scheduling: Schedule) => {
    const set = new Set(ids);
    setTasks((prev) => prev.map((t) => (set.has(t.id) ? { ...t, scheduling } : t)));
  }, []);

  const removeTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /** Puts a removed task back where it was (undo). */
  const restoreTask = useCallback((task: Task) => {
    setTasks((prev) => (prev.some((t) => t.id === task.id) ? prev : [...prev, task]));
  }, []);

  return { tasks, addTask, updateTask, toggleComplete, moveTask, moveMany, removeTask, restoreTask };
}

export type TaskStore = ReturnType<typeof useTasks>;
