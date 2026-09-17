import { useCallback, useEffect, useState } from 'react';
import { loadTasks, saveTasks } from '../lib/storage';
import type { DaySchedule, Task, WeekSchedule } from '../types';

function makeId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const addTask = useCallback((title: string, scheduling: DaySchedule | WeekSchedule) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const task: Task = {
      id: makeId(),
      title: trimmed,
      createdAt: new Date().toISOString(),
      scheduling,
    };
    setTasks((prev) => [...prev, task]);
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completedAt: t.completedAt ? undefined : new Date().toISOString() } : t
      )
    );
  }, []);

  const removeTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { tasks, addTask, toggleComplete, removeTask };
}
