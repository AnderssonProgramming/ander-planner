import { useState } from 'react';
import NavTabs, { ViewId } from './components/NavTabs';
import SummaryView from './components/SummaryView';
import TodayView from './components/TodayView';
import WeekView from './components/WeekView';
import { useTasks } from './hooks/useTasks';

export default function App() {
  const [view, setView] = useState<ViewId>('today');
  const { tasks, addTask, toggleComplete, removeTask } = useTasks();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <h1 className="text-lg font-semibold text-text">ander-planner</h1>
        <NavTabs active={view} onChange={setView} />
      </header>

      <main className="flex-1">
        {view === 'today' && (
          <div className="mx-auto w-full max-w-2xl">
            <TodayView tasks={tasks} onAdd={addTask} onToggle={toggleComplete} onRemove={removeTask} />
          </div>
        )}
        {view === 'week' && (
          <WeekView tasks={tasks} onAdd={addTask} onToggle={toggleComplete} onRemove={removeTask} />
        )}
        {view === 'summary' && (
          <div className="mx-auto w-full max-w-2xl">
            <SummaryView tasks={tasks} />
          </div>
        )}
      </main>
    </div>
  );
}
