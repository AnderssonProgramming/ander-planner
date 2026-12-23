import type { Task } from '../types';

export const STORAGE_KEY = 'ander-planner:tasks';

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false;
  const t = value as Record<string, unknown>;
  const s = t.scheduling as Record<string, unknown> | undefined;
  if (typeof t.id !== 'string' || typeof t.title !== 'string' || !s) return false;
  return (
    (s.type === 'day' && typeof s.date === 'string') ||
    (s.type === 'week' && typeof s.weekStart === 'string') ||
    (s.type === 'month' && typeof s.month === 'string')
  );
}

export function parseTasks(raw: string | null): Task[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isTask) : [];
  } catch {
    return [];
  }
}

export function loadTasks(): Task[] {
  try {
    return parseTasks(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Private mode or a full quota: keep working in memory.
  }
}
