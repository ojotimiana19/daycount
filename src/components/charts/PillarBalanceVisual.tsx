import { useMemo } from 'react';
import {
  Challenge,
  Habit,
  LifePillar,
  WeeklyReview,
} from '../../types/daycount';
import { getRecentDateKeys, getTodayKey } from '../../utils/dates';
import { PILLAR_COLORS } from '../../utils/pillars';
import { PillarIcon } from '../ui/PillarIcon';

interface PillarBalanceVisualProps {
  pillars: LifePillar[];
  challenges: Challenge[];
  habits: Habit[];
  latestReview?: WeeklyReview;
}

export function PillarBalanceVisual({
  pillars,
  challenges,
  habits,
  latestReview,
}: PillarBalanceVisualProps) {
  const todayKey = getTodayKey();

  const metrics = useMemo(() => {
    const windowKeys = new Set(getRecentDateKeys(30, todayKey));

    return pillars.map((pillar) => {
      const pChallenges = challenges.filter(
        (c) => !c.archived && c.pillarId === pillar.id
      );
      const pHabits = habits.filter((h) => !h.archived && h.pillarId === pillar.id);

      let completed = 0;
      let expected = 0;

      pChallenges.forEach((c) => {
        const logs = c.completedDates.filter((d) => windowKeys.has(d)).length;
        completed += logs;
        expected += 30;
      });
      pHabits.forEach((h) => {
        const logs = h.completedDates.filter((d) => windowKeys.has(d)).length;
        completed += logs;
        expected += Math.round((h.targetPerWeek / 7) * 30);
      });

      const executionPct =
        expected > 0 ? Math.min(100, Math.round((completed / expected) * 100)) : 0;
      const reviewScore = latestReview?.pillarScores[pillar.id] ?? null;

      return {
        pillar,
        completed,
        executionPct,
        reviewScore,
        itemCount: pChallenges.length + pHabits.length,
      };
    });
  }, [pillars, challenges, habits, latestReview, todayKey]);

  // SVG Radar coordinates for >= 3 pillars
  const size = 240;
  const center = size / 2;
  const maxRadius = 78;

  const polygonPoints = useMemo(() => {
    if (metrics.length < 3) return '';
    return metrics
      .map((m, idx) => {
        const angle = (Math.PI * 2 * idx) / metrics.length - Math.PI / 2;
        const val = m.reviewScore !== null ? m.reviewScore * 10 : m.executionPct;
        const r = (Math.max(12, val) / 100) * maxRadius;
        return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
      })
      .join(' ');
  }, [metrics, center, maxRadius]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      {metrics.length >= 3 && (
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-56 h-56"
            role="img"
            aria-label="Life Pillars balance radar chart"
          >
            {[0.25, 0.5, 0.75, 1].map((scale) => {
              const ringPoints = metrics
                .map((_, idx) => {
                  const angle = (Math.PI * 2 * idx) / metrics.length - Math.PI / 2;
                  const r = scale * maxRadius;
                  return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={scale}
                  points={ringPoints}
                  fill="none"
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="1"
                />
              );
            })}

            {metrics.map((m, idx) => {
              const angle = (Math.PI * 2 * idx) / metrics.length - Math.PI / 2;
              const x2 = center + maxRadius * Math.cos(angle);
              const y2 = center + maxRadius * Math.sin(angle);
              const labelR = maxRadius + 22;
              const lx = center + labelR * Math.cos(angle);
              const ly = center + labelR * Math.sin(angle);
              const shortLabel = m.pillar.name.split(' ')[0];

              return (
                <g key={m.pillar.id}>
                  <line
                    x1={center}
                    y1={center}
                    x2={x2}
                    y2={y2}
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth="1"
                  />
                  <text
                    x={lx}
                    y={ly + 3}
                    textAnchor="middle"
                    className="fill-slate-600 dark:fill-slate-400 text-[10px] font-medium"
                  >
                    {shortLabel}
                  </text>
                </g>
              );
            })}

            <polygon
              points={polygonPoints}
              className="fill-blue-600/18 dark:fill-blue-400/20 stroke-blue-600 dark:stroke-blue-400"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
            {latestReview
              ? 'Plotted from latest Weekly Review pulse scores'
              : 'Plotted from 30-day execution rate'}
          </p>
        </div>
      )}

      <div className={metrics.length >= 3 ? 'lg:col-span-7 space-y-3.5' : 'lg:col-span-12 space-y-3.5'}>
        {metrics.map((m) => {
          const palette = PILLAR_COLORS[m.pillar.colorKey];
          return (
            <div key={m.pillar.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`${palette.text} shrink-0`}>
                    <PillarIcon iconKey={m.pillar.iconKey} className="w-4 h-4" />
                  </span>
                  <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                    {m.pillar.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 shrink-0 font-mono tabular-nums">
                  <span>{m.executionPct}% 30d</span>
                  {m.reviewScore !== null && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-900 dark:text-slate-200 font-semibold">
                        {m.reviewScore}/10
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${palette.dot}`}
                  style={{ width: `${m.executionPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
