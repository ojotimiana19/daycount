import { useMemo, useState } from 'react';
import { Challenge, Habit } from '../../types/daycount';
import {
  formatShortDate,
  getRecentDateKeys,
  getTodayKey,
} from '../../utils/dates';

interface ConsistencyChartProps {
  challenges: Challenge[];
  habits: Habit[];
  rangeDays: 7 | 30 | 90;
}

interface DayMetric {
  dateKey: string;
  label: string;
  completed: number;
  scheduled: number;
  pct: number;
}

export function ConsistencyChart({
  challenges,
  habits,
  rangeDays,
}: ConsistencyChartProps) {
  const todayKey = getTodayKey();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const series = useMemo<DayMetric[]>(() => {
    const keys = getRecentDateKeys(rangeDays, todayKey);
    const activeHabits = habits.filter((h) => !h.archived);

    return keys.map((dateKey) => {
      const activeChallengesOnDay = challenges.filter((c) => {
        if (c.archived) return false;
        return dateKey >= c.startDate;
      });
      const scheduled = activeChallengesOnDay.length + activeHabits.length;

      let completed = 0;
      activeChallengesOnDay.forEach((c) => {
        if (c.completedDates.includes(dateKey)) completed += 1;
      });
      activeHabits.forEach((h) => {
        if (h.completedDates.includes(dateKey)) completed += 1;
      });

      const pct = scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;
      return {
        dateKey,
        label: formatShortDate(dateKey),
        completed,
        scheduled,
        pct,
      };
    });
  }, [challenges, habits, rangeDays, todayKey]);

  const focused =
    activeIndex !== null ? series[activeIndex] : series[series.length - 1];

  const chartHeight = 172;
  const chartWidth = 640;
  const paddingLeft = 36;
  const paddingRight = 12;
  const paddingTop = 14;
  const paddingBottom = 26;
  const innerWidth = chartWidth - paddingLeft - paddingRight;
  const innerHeight = chartHeight - paddingTop - paddingBottom;
  const step = innerWidth / Math.max(1, series.length);
  const barWidth = Math.max(3, Math.min(28, step * 0.66));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {focused ? (
            <span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {focused.label}
              </span>{' '}
              <span aria-hidden="true">·</span>{' '}
              <span className="font-mono tabular-nums">
                {focused.completed}/{focused.scheduled} completed ({focused.pct}%)
              </span>
            </span>
          ) : (
            'Hover or tap any bar to inspect daily completion'
          )}
        </div>
        <div className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          Avg{' '}
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {series.length > 0
              ? Math.round(
                  series.reduce((sum, item) => sum + item.pct, 0) / series.length
                )
              : 0}
            %
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-44 min-w-[320px]"
          role="img"
          aria-label={`${rangeDays}-day completion consistency chart`}
        >
          {[0, 50, 100].map((tick) => {
            const y = paddingTop + innerHeight - (tick / 100) * innerHeight;
            return (
              <g key={tick}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={chartWidth - paddingRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="1"
                  strokeDasharray={tick === 0 ? undefined : '3 3'}
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 font-mono text-[10px]"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {series.map((item, idx) => {
            const barH = Math.max(
              item.pct > 0 ? 4 : 2,
              (item.pct / 100) * innerHeight
            );
            const x = paddingLeft + idx * step + (step - barWidth) / 2;
            const y = paddingTop + innerHeight - barH;
            const isActive = activeIndex === idx;
            const showLabel =
              rangeDays === 7 ||
              (rangeDays === 30 && (idx % 5 === 0 || idx === series.length - 1)) ||
              (rangeDays === 90 && (idx % 15 === 0 || idx === series.length - 1));

            return (
              <g
                key={item.dateKey}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
                onClick={() => setActiveIndex(idx)}
              >
                <rect
                  x={paddingLeft + idx * step}
                  y={paddingTop}
                  width={step}
                  height={innerHeight}
                  fill="transparent"
                />
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barH}
                  rx={Math.min(4, barWidth / 2)}
                  className={
                    item.pct === 0
                      ? 'fill-slate-200 dark:fill-slate-800'
                      : isActive
                        ? 'fill-blue-700 dark:fill-blue-300'
                        : item.pct >= 75
                          ? 'fill-blue-600 dark:fill-blue-500'
                          : 'fill-blue-400/80 dark:fill-blue-500/60'
                  }
                />
                {showLabel && (
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight - 6}
                    textAnchor="middle"
                    className="fill-slate-400 dark:fill-slate-500 font-mono text-[9px]"
                  >
                    {item.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
