import { describe, expect, it } from 'vitest';
import { parseQuickAdd } from './parse';

// Tuesday, 22 December 2026
const NOW = new Date(2026, 11, 22, 9, 0);

describe('parseQuickAdd', () => {
  it('leaves plain text alone', () => {
    expect(parseQuickAdd('Buy oat milk', NOW)).toEqual({ title: 'Buy oat milk' });
  });

  it('reads relative days in English and Spanish', () => {
    expect(parseQuickAdd('Call mom tomorrow', NOW)).toEqual({ title: 'Call mom', scheduling: { type: 'day', date: '2026-12-23' } });
    expect(parseQuickAdd('Llamar a mamá mañana', NOW).scheduling).toEqual({ type: 'day', date: '2026-12-23' });
    expect(parseQuickAdd('Pay rent today', NOW).scheduling).toEqual({ type: 'day', date: '2026-12-22' });
    expect(parseQuickAdd('Ship it day after tomorrow', NOW)).toEqual({ title: 'Ship it', scheduling: { type: 'day', date: '2026-12-24' } });
    expect(parseQuickAdd('Renew passport in 10 days', NOW).scheduling).toEqual({ type: 'day', date: '2027-01-01' });
  });

  it('reads weekdays as the next occurrence, today included', () => {
    expect(parseQuickAdd('Gym fri', NOW)).toEqual({ title: 'Gym', scheduling: { type: 'day', date: '2026-12-25' } });
    expect(parseQuickAdd('Standup on Tuesday', NOW).scheduling).toEqual({ type: 'day', date: '2026-12-22' });
    expect(parseQuickAdd('Review lunes', NOW).scheduling).toEqual({ type: 'day', date: '2026-12-28' });
    expect(parseQuickAdd('Brunch sábado', NOW).scheduling).toEqual({ type: 'day', date: '2026-12-26' });
  });

  it('reads weeks, months and ISO dates', () => {
    expect(parseQuickAdd('Plan Q1 next week', NOW)).toEqual({ title: 'Plan Q1', scheduling: { type: 'week', weekStart: '2026-12-28' } });
    expect(parseQuickAdd('Clean garage this week', NOW).scheduling).toEqual({ type: 'week', weekStart: '2026-12-21' });
    expect(parseQuickAdd('File taxes this month', NOW)).toEqual({ title: 'File taxes', scheduling: { type: 'month', month: '2026-12' } });
    expect(parseQuickAdd('Book flights próximo mes', NOW).scheduling).toEqual({ type: 'month', month: '2027-01' });
    expect(parseQuickAdd('Dentist 2026-12-28', NOW)).toEqual({ title: 'Dentist', scheduling: { type: 'day', date: '2026-12-28' } });
  });

  it('reads priority and a tag anywhere', () => {
    expect(parseQuickAdd('Call mom tomorrow !high #family', NOW)).toEqual({
      title: 'Call mom',
      scheduling: { type: 'day', date: '2026-12-23' },
      priority: 'high',
      tag: 'family',
    });
    expect(parseQuickAdd('#Gym legs !low', NOW)).toEqual({ title: 'legs', priority: 'low', tag: 'gym' });
    expect(parseQuickAdd('Fix prod bug !!', NOW).priority).toBe('high');
  });

  it('does not eat words that only contain a keyword', () => {
    expect(parseQuickAdd('Read Monday.com docs', NOW).title).toBe('Read Monday.com docs');
    expect(parseQuickAdd('Sunscreen and sundays', NOW)).toEqual({ title: 'Sunscreen and sundays' });
    expect(parseQuickAdd('Wow!', NOW)).toEqual({ title: 'Wow!' });
  });

  it('keeps a lone keyword as the title', () => {
    expect(parseQuickAdd('tomorrow', NOW)).toEqual({ title: 'tomorrow' });
  });
});
