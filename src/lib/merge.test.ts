import { describe, expect, it } from 'vitest';
import { mergeRemote, rowsFor, stamp, type LocalState } from './merge';
import type { Task } from '../types';

const task = (id: string, title: string, updatedAt?: string): Task => ({
  id,
  title,
  createdAt: '2026-12-01T10:00:00.000Z',
  ...(updatedAt ? { updatedAt } : {}),
  scheduling: { type: 'day', date: '2026-12-24' },
});

const empty: LocalState = { tasks: [], deleted: {} };

describe('stamp', () => {
  it('uses updatedAt, else the newest of completed and created', () => {
    expect(stamp(task('a', 'x', '2026-12-05T00:00:00.000Z'))).toBe('2026-12-05T00:00:00.000Z');
    expect(stamp({ ...task('a', 'x'), completedAt: '2026-12-03T00:00:00.000Z' })).toBe('2026-12-03T00:00:00.000Z');
    expect(stamp(task('a', 'x'))).toBe('2026-12-01T10:00:00.000Z');
  });
});

describe('mergeRemote', () => {
  it('adds tasks that exist only on the server', () => {
    const next = mergeRemote(empty, [{ id: 'a', data: task('a', 'From phone'), updated_at: '2026-12-02T00:00:00+00:00', deleted: false }]);
    expect(next.tasks).toEqual([{ ...task('a', 'From phone'), updatedAt: '2026-12-02T00:00:00+00:00' }]);
  });

  it('takes the newer edit and keeps the local one on ties or when local is newer', () => {
    const local: LocalState = { tasks: [task('a', 'Laptop', '2026-12-02T12:00:00.000Z')], deleted: {} };
    const older = mergeRemote(local, [{ id: 'a', data: task('a', 'Phone'), updated_at: '2026-12-02T11:00:00+00:00', deleted: false }]);
    expect(older).toBe(local);
    const tie = mergeRemote(local, [{ id: 'a', data: task('a', 'Phone'), updated_at: '2026-12-02T12:00:00+00:00', deleted: false }]);
    expect(tie).toBe(local);
    const newerRow = mergeRemote(local, [{ id: 'a', data: task('a', 'Phone'), updated_at: '2026-12-02T13:00:00+00:00', deleted: false }]);
    expect(newerRow.tasks[0].title).toBe('Phone');
  });

  it('applies a newer deletion and remembers it', () => {
    const local: LocalState = { tasks: [task('a', 'Laptop', '2026-12-02T12:00:00.000Z')], deleted: {} };
    const next = mergeRemote(local, [{ id: 'a', data: null, updated_at: '2026-12-03T00:00:00+00:00', deleted: true }]);
    expect(next.tasks).toEqual([]);
    expect(next.deleted).toEqual({ a: '2026-12-03T00:00:00+00:00' });
  });

  it('does not resurrect a task deleted here after the server copy', () => {
    const local: LocalState = { tasks: [], deleted: { a: '2026-12-04T00:00:00.000Z' } };
    const next = mergeRemote(local, [{ id: 'a', data: task('a', 'Old'), updated_at: '2026-12-03T00:00:00+00:00', deleted: false }]);
    expect(next).toBe(local);
  });

  it('brings back a task restored on another device after the deletion', () => {
    const local: LocalState = { tasks: [], deleted: { a: '2026-12-04T00:00:00.000Z' } };
    const next = mergeRemote(local, [{ id: 'a', data: task('a', 'Restored'), updated_at: '2026-12-05T00:00:00+00:00', deleted: false }]);
    expect(next.tasks.map((t) => t.title)).toEqual(['Restored']);
    expect(next.deleted).toEqual({});
  });
});

describe('rowsFor', () => {
  it('uploads live tasks as data and deletions as tombstones', () => {
    const state: LocalState = { tasks: [task('a', 'Live', '2026-12-02T00:00:00.000Z')], deleted: { b: '2026-12-03T00:00:00.000Z' } };
    expect(rowsFor(state, ['a', 'b', 'missing'], 'u1')).toEqual([
      { user_id: 'u1', id: 'a', data: state.tasks[0], updated_at: '2026-12-02T00:00:00.000Z', deleted: false },
      { user_id: 'u1', id: 'b', data: null, updated_at: '2026-12-03T00:00:00.000Z', deleted: true },
    ]);
  });
});
