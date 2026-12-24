import type { Task } from '../types';

/** One row of the `tasks` table in Supabase. */
export interface RemoteRow {
  id: string;
  data: Task | null;
  updated_at: string;
  deleted: boolean;
}

export interface LocalState {
  tasks: Task[];
  /** Deleted task ids and when they were deleted, so a deletion syncs like an edit. */
  deleted: Record<string, string>;
}

/** When a task last changed. Tasks saved before sync existed fall back to their newest date. */
export function stamp(t: Task): string {
  if (t.updatedAt) return t.updatedAt;
  return t.completedAt && t.completedAt > t.createdAt ? t.completedAt : t.createdAt;
}

/** Compares ISO timestamps as instants (rows from Postgres use +00:00, browsers use Z). */
function newer(a: string, b: string): boolean {
  return Date.parse(a) > Date.parse(b);
}

/**
 * Folds rows from the server into the local state. Newest change wins;
 * on a tie the local copy stays. Returns the same object when nothing changed.
 */
export function mergeRemote(state: LocalState, rows: RemoteRow[]): LocalState {
  let tasks = state.tasks;
  let deleted = state.deleted;
  let changed = false;

  for (const row of rows) {
    const local = tasks.find((t) => t.id === row.id);
    const localTime = local ? stamp(local) : deleted[row.id];
    if (localTime && !newer(row.updated_at, localTime)) continue;

    if (row.deleted || !row.data) {
      if (local) tasks = tasks.filter((t) => t.id !== row.id);
      deleted = { ...deleted, [row.id]: row.updated_at };
    } else {
      const incoming: Task = { ...row.data, id: row.id, updatedAt: row.updated_at };
      tasks = local ? tasks.map((t) => (t.id === row.id ? incoming : t)) : [...tasks, incoming];
      if (row.id in deleted) {
        const { [row.id]: _gone, ...rest } = deleted;
        void _gone;
        deleted = rest;
      }
    }
    changed = true;
  }

  return changed ? { tasks, deleted } : state;
}

/** The rows to upload for the given ids: live tasks as data, deleted ones as tombstones. */
export function rowsFor(state: LocalState, ids: Iterable<string>, userId: string) {
  const rows: (RemoteRow & { user_id: string })[] = [];
  for (const id of ids) {
    const task = state.tasks.find((t) => t.id === id);
    if (task) rows.push({ user_id: userId, id, data: task, updated_at: stamp(task), deleted: false });
    else if (state.deleted[id]) rows.push({ user_id: userId, id, data: null, updated_at: state.deleted[id], deleted: true });
  }
  return rows;
}
