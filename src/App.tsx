import { useCallback, useEffect, useState } from 'react';
import Composer from './components/Composer';
import InsightsView from './components/InsightsView';
import MonthView from './components/MonthView';
import Shell, { VIEWS, ViewId } from './components/Shell';
import Toaster from './components/Toaster';
import TodayView from './components/TodayView';
import WeekView from './components/WeekView';
import { useTheme } from './hooks/useTheme';
import { PlannerProvider, usePlanner } from './state/planner';

function viewFromHash(): ViewId {
  const id = window.location.hash.slice(1);
  return VIEWS.some((v) => v.id === id) ? (id as ViewId) : 'today';
}

function isTyping(el: EventTarget | null): boolean {
  const t = el as HTMLElement | null;
  return Boolean(t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)));
}

function Planner() {
  const [view, setViewState] = useState<ViewId>(viewFromHash);
  const { theme, toggle } = useTheme();
  const { openComposer, composerOpen } = usePlanner();

  const setView = useCallback((v: ViewId) => {
    if (window.location.hash.slice(1) !== v) window.history.pushState(null, '', `#${v}`);
    setViewState(v);
    document.getElementById('main')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onPop = () => setViewState(viewFromHash());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.title = `${VIEWS.find((v) => v.id === view)?.label} · ander/planner`;
  }, [view]);

  // Keyboard: ⌘/Ctrl K or N for a new task, 1–4 to switch views.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openComposer();
        return;
      }
      if (composerOpen || isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        openComposer();
      }
      const v = VIEWS.find((x) => x.key === e.key);
      if (v) setView(v.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openComposer, composerOpen, setView]);

  return (
    <Shell view={view} onView={setView} theme={theme} onToggleTheme={toggle}>
      {view === 'today' && <TodayView theme={theme} />}
      {view === 'week' && <WeekView />}
      {view === 'month' && <MonthView theme={theme} />}
      {view === 'insights' && <InsightsView />}
      <Composer />
      <Toaster />
    </Shell>
  );
}

export default function App() {
  return (
    <PlannerProvider>
      <Planner />
    </PlannerProvider>
  );
}
