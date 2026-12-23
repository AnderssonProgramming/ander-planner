# ander/planner

A calm, local-first planner for **days, weeks and months**, with a 3D day orb, a month skyline and honest completion insights. Live: [ander-planner.vercel.app](https://ander-planner.vercel.app).

## Features

- **Today**: a glass orb that fills with light as the day's tasks get done, one satellite per task (done ones glow). Tasks left over from past days are listed under *Carried over*, and one click moves them all to today. Below that, a lane for *sometime this week* and one for *sometime this month*.
- **Week**: a Monday–Sunday board. Drag tasks between days or into the *anytime this week* tray, and add tasks right in a column. Past, current and next weeks.
- **Month**: a 3D **skyline** where every day is a column. Its height is the number of tasks; blue means planned, orange means done. A floating ring marks today. Hovering or clicking a column highlights the same day in the calendar (and back). The selected day and the month's goals sit beside the calendar.
- **Insights**: today, the week's rate, the current and best streak, the last 30 days, an 8-week trend, a by-weekday breakdown, an 18-week heatmap and tags. A day only counts as *fulfilled* when every task on it is done.
- **Type naturally**: the quick-add boxes and the composer understand the following, and show what will be created before you press Enter:
  - days: `tomorrow`, `fri`, `in 3 days`, `2027-01-15`
  - weeks and months: `next week`, `this month`
  - Spanish (`mañana`, `viernes`, `próxima semana`)
  - priority: `!high` / `!` / `!low`
  - tags: `#gym`
- **Fast to use**: <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>K</kbd> or <kbd>N</kbd> opens the composer, <kbd>1</kbd>–<kbd>4</kbd> switch views, double-click or <kbd>Enter</kbd> renames a task, and deleting or moving a task can be undone. Each view has its own URL (`#week`), so the back button works.
- **Everywhere**:
  - dark and light themes, painted before the app loads;
  - phone layout with a bottom tab bar and an add button;
  - tasks stay in sync across browser tabs.

All data stays in the browser (`localStorage`, same key as before, so existing tasks carry over). There's no backend, account or tracking.

## The 3D, responsibly

- **Lazy:** three.js and React Three Fiber are loaded only when a scene is shown.
- **Paused:** the scenes stop rendering off screen, in a hidden tab, and for people who prefer reduced motion (they get a single still frame).
- **Decorative:** the scenes are hidden from screen readers. Every number they show is also in the page as text and buttons.
- **Fallback:** without WebGL, or if a scene fails, Today shows a 2D progress ring. `?3d=off` forces this, for testing.
- **Custom:** no 3D helper library. The orb is a custom GLSL shader (Fresnel glass with an animated liquid level), and the skyline is a single instanced mesh.

## Getting started

```bash
npm install
npm run dev
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the local dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm test` | Unit tests: dates, metrics and the quick-add parser |

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS, three.js with React Three Fiber, date-fns, Vitest.
