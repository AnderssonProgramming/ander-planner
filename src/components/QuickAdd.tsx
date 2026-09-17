import { FormEvent, useState } from 'react';

interface QuickAddProps {
  placeholder: string;
  accentClassName?: string;
  compact?: boolean;
  onAdd: (title: string) => void;
}

export default function QuickAdd({
  placeholder,
  accentClassName = 'focus:border-accent',
  compact = false,
  onAdd,
}: QuickAddProps) {
  const [value, setValue] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    onAdd(value);
    setValue('');
  }

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="flex min-w-0 gap-1.5">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className={`w-0 min-w-0 flex-1 rounded-md border border-border bg-surface px-2 py-1.5 text-xs text-text placeholder:text-muted outline-none transition-colors ${accentClassName}`}
        />
        <button
          type="submit"
          aria-label="Add task"
          className="flex shrink-0 items-center justify-center rounded-md bg-accent px-1.5 py-1.5 text-white transition-opacity hover:opacity-90 active:opacity-80"
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
            <path d="M8 3v10M3 8h10" strokeLinecap="round" />
          </svg>
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className={`flex-1 rounded-lg border border-border bg-surface px-4 py-2.5 text-text placeholder:text-muted outline-none transition-colors ${accentClassName}`}
      />
      <button
        type="submit"
        className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 active:opacity-80"
      >
        Add
      </button>
    </form>
  );
}
