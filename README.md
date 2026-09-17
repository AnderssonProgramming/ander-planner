# ander-planner

A calm, local-first daily/weekly task planner with completion metrics — built to make offloading tasks out of your head as low-friction as possible.

## Features

- **Today** — a single quick-add box for whatever's on your mind, plus a "this week" section for tasks without a fixed day.
- **Week** — a Monday–Sunday grid to place tasks on specific days, with prev/next week navigation.
- **Summary** — completion metrics: today's status, this week's completion rate, current streak, and a 6-week trend, using an all-or-nothing definition (a day only counts as "fulfilled" if every task on it was completed).

All data is stored locally in the browser (`localStorage`) — there's no backend, account, or sync.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL in your browser.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the local dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the unit tests |

## Tech stack

Vite, React, TypeScript, Tailwind CSS, date-fns, Vitest.
