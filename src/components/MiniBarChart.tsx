export interface BarDatum {
  label: string;
  /** 0-1 fraction, or null when there's no data for this bar (distinct from 0). */
  value: number | null;
  tooltip: string;
}

interface MiniBarChartProps {
  data: BarDatum[];
  barAreaHeight?: number;
}

export default function MiniBarChart({ data, barAreaHeight = 80 }: MiniBarChartProps) {
  return (
    <div className="flex w-full items-end gap-1.5" role="img" aria-label="Completion by period">
      {data.map((d) => {
        const hasData = d.value !== null;
        const barHeight = hasData ? Math.max(4, d.value! * barAreaHeight) : 3;
        return (
          <div key={d.label} className="flex min-w-0 flex-1 flex-col items-center gap-1.5" title={d.tooltip}>
            <div className="flex w-full items-end justify-center" style={{ height: barAreaHeight }}>
              <div
                className={`w-full rounded-t-[4px] ${hasData ? 'bg-accent' : 'bg-border'}`}
                style={{ height: barHeight }}
              />
            </div>
            <span className="w-full truncate text-center text-[10px] text-muted">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
