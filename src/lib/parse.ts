import { addDays, addMonths, getDay, isValid, parseISO } from 'date-fns';
import type { Priority, Schedule } from '../types';
import { monthISO, startOfWeekISO, toISO } from './dates';

export interface ParsedTask {
  title: string;
  /** Only set when the text named a time; otherwise the caller's default applies. */
  scheduling?: Schedule;
  priority?: Priority;
  tag?: string;
}

// Word boundaries that understand accents (mañana, sábado).
const B = '(?<![\\p{L}\\p{N}])';
const E = '(?![\\p{L}\\p{N}]|[./@][\\p{L}\\p{N}])';

const WEEKDAYS: [string, number][] = [
  ['sunday|domingo', 0],
  ['monday|mon|lunes', 1],
  ['tuesday|tues|tue|martes', 2],
  ['wednesday|wed|mi[ée]rcoles', 3],
  ['thursday|thurs|thur|thu|jueves', 4],
  ['friday|fri|viernes', 5],
  ['saturday|sat|s[áa]bado', 6],
];

type Rule = [RegExp, (m: RegExpExecArray, now: Date) => Schedule | null];

const day = (d: Date): Schedule => ({ type: 'day', date: toISO(d) });

const RULES: Rule[] = [
  [
    new RegExp(`${B}(?:on\\s+)?(\\d{4}-\\d{2}-\\d{2})${E}`, 'iu'),
    (m) => {
      const d = parseISO(m[1]);
      return isValid(d) ? day(d) : null;
    },
  ],
  [new RegExp(`${B}(?:in|en)\\s+(\\d{1,3})\\s+(?:days?|d[íi]as?)${E}`, 'iu'), (m, now) => day(addDays(now, Number(m[1])))],
  [new RegExp(`${B}(?:next\\s+week|pr[óo]xima\\s+semana)${E}`, 'iu'), (_, now) => ({ type: 'week', weekStart: startOfWeekISO(addDays(now, 7)) })],
  [new RegExp(`${B}(?:this\\s+week|esta\\s+semana)${E}`, 'iu'), (_, now) => ({ type: 'week', weekStart: startOfWeekISO(now) })],
  [new RegExp(`${B}(?:next\\s+month|pr[óo]ximo\\s+mes)${E}`, 'iu'), (_, now) => ({ type: 'month', month: monthISO(addMonths(now, 1)) })],
  [new RegExp(`${B}(?:this\\s+month|este\\s+mes)${E}`, 'iu'), (_, now) => ({ type: 'month', month: monthISO(now) })],
  [new RegExp(`${B}(?:day\\s+after\\s+tomorrow|pasado\\s+ma[ñn]ana)${E}`, 'iu'), (_, now) => day(addDays(now, 2))],
  [new RegExp(`${B}(?:tomorrow|tmrw|ma[ñn]ana)${E}`, 'iu'), (_, now) => day(addDays(now, 1))],
  [new RegExp(`${B}(?:today|tonight|hoy)${E}`, 'iu'), (_, now) => day(now)],
  ...WEEKDAYS.map<Rule>(([names, target]) => [
    new RegExp(`${B}(?:on\\s+|el\\s+)?(?:${names})${E}`, 'iu'),
    (_, now) => day(addDays(now, (target - getDay(now) + 7) % 7)),
  ]),
];

const PRIORITY = /(^|\s)(!high|!low|!h|!l|!{1,3})(?=\s|$)/i;
const TAG = /(^|\s)#([\p{L}\p{N}_-]+)/u;

function strip(text: string, index: number, length: number): string {
  return `${text.slice(0, index)} ${text.slice(index + length)}`;
}

/**
 * Reads the shorthand of the quick-add box:
 * "Call mom tomorrow !high #family", "Gym fri", "Taxes this month", "Dentist 2026-12-28".
 * English and Spanish date words; "!" or "!high" for high priority, "!low" for low.
 */
export function parseQuickAdd(input: string, now: Date = new Date()): ParsedTask {
  let text = ` ${input} `;
  const result: Omit<ParsedTask, 'title'> = {};

  const p = PRIORITY.exec(text);
  if (p) {
    result.priority = /^!(low|l)$/i.test(p[2]) ? 'low' : 'high';
    text = strip(text, p.index + p[1].length, p[2].length);
  }

  const t = TAG.exec(text);
  if (t) {
    result.tag = t[2].toLowerCase();
    text = strip(text, t.index + t[1].length, t[2].length + 1);
  }

  for (const [re, toSchedule] of RULES) {
    const m = re.exec(text);
    if (!m) continue;
    const scheduling = toSchedule(m, now);
    if (!scheduling) continue;
    result.scheduling = scheduling;
    text = strip(text, m.index, m[0].length);
    break;
  }

  const title = text.replace(/\s+/g, ' ').replace(/^[\s,–-]+|[\s,–-]+$/g, '');
  // "tomorrow" alone is a task called "tomorrow", not an empty one.
  if (!title) return { title: input.trim() };
  return { title, ...result };
}
