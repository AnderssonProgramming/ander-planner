export type ViewId = 'today' | 'week' | 'summary';

const TABS: { id: ViewId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Week' },
  { id: 'summary', label: 'Summary' },
];

interface NavTabsProps {
  active: ViewId;
  onChange: (id: ViewId) => void;
}

export default function NavTabs({ active, onChange }: NavTabsProps) {
  return (
    <nav className="flex gap-1 rounded-lg border border-border bg-surface p-1">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
            active === tab.id ? 'bg-accent text-white' : 'text-muted hover:text-text'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
