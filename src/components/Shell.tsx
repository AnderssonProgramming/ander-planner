import { ReactNode } from 'react';
import { currentStreak } from '../lib/metrics';
import { usePlanner } from '../state/planner';
import Account from './Account';
import type { Theme } from '../hooks/useTheme';
import { IconFlame, IconInsights, IconMonth, IconMoon, IconPlus, IconSun, IconToday, IconWeek } from './icons';

export type ViewId = 'today' | 'week' | 'month' | 'insights';

export const VIEWS: { id: ViewId; label: string; key: string; Icon: typeof IconToday }[] = [
  { id: 'today', label: 'Today', key: '1', Icon: IconToday },
  { id: 'week', label: 'Week', key: '2', Icon: IconWeek },
  { id: 'month', label: 'Month', key: '3', Icon: IconMonth },
  { id: 'insights', label: 'Insights', key: '4', Icon: IconInsights },
];

interface ShellProps {
  view: ViewId;
  onView: (v: ViewId) => void;
  theme: Theme;
  onToggleTheme: () => void;
  children: ReactNode;
}

export default function Shell({ view, onView, theme, onToggleTheme, children }: ShellProps) {
  const { tasks, today, openComposer } = usePlanner();
  const streak = currentStreak(tasks, today);
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <div className="shell">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">
            ander<span>/planner</span>
          </span>
        </div>

        <button type="button" className="btn btn--primary btn--block" onClick={openComposer}>
          <IconPlus size={16} /> New task
          <kbd className="ml-auto">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
        </button>

        <nav aria-label="Views" className="nav">
          {VIEWS.map(({ id, label, key, Icon }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={view === id ? 'page' : undefined}
              className="nav__item"
              onClick={(e) => {
                e.preventDefault();
                onView(id);
              }}
            >
              <Icon size={18} />
              {label}
              <kbd className="ml-auto">{key}</kbd>
            </a>
          ))}
        </nav>

        <div className="sidebar__account">
          <Account />
        </div>

        <div className="sidebar__foot">
          <div className="streak" title="Consecutive days with every task done">
            <IconFlame size={18} className={streak > 0 ? 'text-accent' : 'text-muted'} />
            <div>
              <div className="streak__value">{streak}</div>
              <div className="streak__label">day streak</div>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn--lg"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
        </div>
      </aside>

      <header className="topbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">
            ander<span>/planner</span>
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Account compact />
          <span className="streak-pill" title="Day streak">
            <IconFlame size={15} /> {streak}
          </span>
          <button
            type="button"
            className="icon-btn icon-btn--lg"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
        </div>
      </header>

      <main id="main" className="main" tabIndex={-1}>
        {children}
      </main>

      <nav aria-label="Views" className="tabbar">
        {VIEWS.map(({ id, label, Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={view === id ? 'page' : undefined}
            className="tabbar__item"
            onClick={(e) => {
              e.preventDefault();
              onView(id);
            }}
          >
            <Icon size={20} />
            <span>{label}</span>
          </a>
        ))}
      </nav>
      <button type="button" className="fab" onClick={openComposer} aria-label="New task">
        <IconPlus size={24} />
      </button>
    </div>
  );
}
