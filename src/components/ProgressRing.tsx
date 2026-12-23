interface ProgressRingProps {
  value: number;
  size?: number;
  label?: string;
}

/** The 2D stand-in for the orb: used without WebGL and while the 3D scene loads. */
export default function ProgressRing({ value, size = 220, label }: ProgressRingProps) {
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size}>
        <defs>
          <linearGradient id="ring-grad" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="var(--accent-soft)" />
            <stop offset="1" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--line)" strokeWidth="5" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="url(#ring-grad)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value)}
          transform="rotate(-90 50 50)"
          style={{ transition: 'stroke-dashoffset 600ms var(--ease)' }}
        />
      </svg>
      {label && <span className="ring__label">{label}</span>}
    </div>
  );
}
