import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Challenge,
  Habit,
  LifePillar,
  WeeklyReview,
} from '../../types/daycount';
import { getRecentDateKeys, getTodayKey } from '../../utils/dates';
import { PILLAR_COLORS } from '../../utils/pillars';
import { PillarIcon } from '../ui/PillarIcon';

interface PillarsViewProps {
  pillars: LifePillar[];
  challenges: Challenge[];
  habits: Habit[];
  weeklyReviews: WeeklyReview[];
  onCreatePillar: () => void;
  onEditPillar: (pillar: LifePillar) => void;
  onDeletePillar: (pillarId: string) => void;
}

export function PillarsView({
  pillars,
  challenges,
  habits,
  weeklyReviews,
  onCreatePillar,
  onEditPillar,
  onDeletePillar,
}: PillarsViewProps) {
  const todayKey = getTodayKey();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const latestReview = useMemo(() => {
    if (weeklyReviews.length === 0) return undefined;
    return [...weeklyReviews].sort((a, b) =>
      b.weekStartDate.localeCompare(a.weekStartDate)
    )[0];
  }, [weeklyReviews]);

  const windowKeys = useMemo(
    () => new Set(getRecentDateKeys(30, todayKey)),
    [todayKey]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Life Pillars
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Core domains organizing your 30/60/90-day challenges, daily habits, and weekly pulse checks.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreatePillar}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Pillar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {pillars.map((pillar) => {
          const palette = PILLAR_COLORS[pillar.colorKey];
          const pChallenges = challenges.filter(
            (c) => !c.archived && c.pillarId === pillar.id
          );
          const pHabits = habits.filter(
            (h) => !h.archived && h.pillarId === pillar.id
          );
          const checkIns30d =
            pChallenges.reduce(
              (s, c) => s + c.completedDates.filter((d) => windowKeys.has(d)).length,
              0
            ) +
            pHabits.reduce(
              (s, h) => s + h.completedDates.filter((d) => windowKeys.has(d)).length,
              0
            );
          const latestScore = latestReview?.pillarScores[pillar.id];

          return (
            <div
              key={pillar.id}
              className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${palette.surface} ${palette.text}`}
                    >
                      <PillarIcon iconKey={pillar.iconKey} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {pillar.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {pChallenges.length} challenge{pChallenges.length === 1 ? '' : 's'} ·{' '}
                        {pHabits.length} habit{pHabits.length === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>

                  {latestScore !== undefined && (
                    <div className="text-right shrink-0">
                      <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {latestScore}/10
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Latest pulse
                      </div>
                    </div>
                  )}
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pillar.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {checkIns30d} check-ins (30d)
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEditPillar(pillar)}
                    aria-label={`Edit ${pillar.name}`}
                    className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  {pillars.length > 1 &&
                    (confirmDeleteId === pillar.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDeletePillar(pillar.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-red-600 text-white text-xs font-medium whitespace-nowrap"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(pillar.id)}
                        aria-label={`Delete ${pillar.name}`}
                        className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
