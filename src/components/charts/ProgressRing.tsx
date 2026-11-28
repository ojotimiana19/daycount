interface ProgressRingProps {
  value: number; // 0..100
  size?: number;
  strokeWidth?: number;
  strokeClassName?: string;
  label: string;
}

export function ProgressRing({
  value,
  size = 56,
  strokeWidth = 5,
  strokeClassName = 'stroke-blue-600 dark:stroke-blue-400',
  label,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-slate-200 dark:stroke-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${strokeClassName} transition-all duration-300`}
        />
      </svg>
      <span className="absolute font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
        {label}
      </span>
    </div>
  );
}
