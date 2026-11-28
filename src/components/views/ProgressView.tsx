import { useMemo, useState } from 'react';
import {
  Challenge,
  EvaluatedBadge,
  Habit,
  LifePillar,
  WeeklyReview,
} from '../../types/daycount';
import {
  computeStreaks,
  getChallengeProgress,
  getTodayKey,
} from '../../utils/dates';
import { ActivityHeatmap } from '../charts/ActivityHeatmap';
import { ConsistencyChart } from '../charts/ConsistencyChart';
import { PillarBalanceVisual } from '../charts/PillarBalanceVisual';

interface ProgressViewProps {
  pillars: LifePillar[];
  challenges: Challenge[];
  habits: Habit[];
  weeklyReviews: WeeklyReview[];
  badges: EvaluatedBadge[];
}

export function ProgressView({
  pillars,
  challenges,
  habits,
  weeklyReviews,
  badges,
}: ProgressViewProps) {
  const todayKey = getTodayKey();
  const [rangeDays, setRangeDays] = useState<7 | 30 | 90>(30);

  const stats = useMemo(() => {
    const totalCheckIns =
      challenges.reduce((s, c) => s + c.completedDates.length, 0) +
      habits.reduce((s, h) => s + h.completedDates.length, 0);

    const bestStreak = [
      ...challenges.map((c) => computeStreaks(c.completedDates, todayKey).best),
      ...habits.map((h) => computeStreaks(h.completedDates, todayKey).best),
    ].reduce((max, val) => Math.max(max, val), 0);

    const completedChallenges = challenges.filter(
      (c) =>
        getChallengeProgress(
          c.startDate,
          c.durationDays,
          c.completedDates,
          todayKey
        ).isCompleted
    ).length;

    const unlockedBadges = badges.filter((b) => b.unlocked).length;

    return {
      totalCheckIns,
      bestStreak,
      completedChallenges,
      unlockedBadges,
    };
  }, [challenges, habits, badges, todayKey]);

  const latestReview = useMemo(() => {
    if (weeklyReviews.length === 0) return undefined;
    return [...weeklyReviews].sort((a, b) =>
      b.weekStartDate.localeCompare(a.weekStartDate)
    )[0];
  }, [weeklyReviews]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Progress &amp; Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track consistency trends, 90-day activity density, and Life Pillar balance.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start sm:self-auto">
          {([7, 30, 90] as const).map((days) => {
            const active = rangeDays === days;
            return (
              <button
                key={days}
                type="button"
                onClick={() => setRangeDays(days)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-[#131C31] text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {days}D
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Lifetime Check-Ins
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {stats.totalCheckIns}
          </div>
        </div>
        <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Best Streak
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {stats.bestStreak}d
          </div>
        </div>
        <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Challenges Finished
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {stats.completedChallenges}
          </div>
        </div>
        <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Badges Earned
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {stats.unlockedBadges}/{badges.length}
          </div>
        </div>
      </div>

      {/* Consistency Chart */}
      <section className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Daily Completion Consistency ({rangeDays}-Day Window)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Combined completion percentage across active challenges and habits per day.
          </p>
        </div>
        <ConsistencyChart
          challenges={challenges}
          habits={habits}
          rangeDays={rangeDays}
        />
      </section>

      {/* 90-Day Heatmap */}
      <section className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            90-Day Activity Heatmap
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Select any square to inspect exact daily check-in counts.
          </p>
        </div>
        <ActivityHeatmap challenges={challenges} habits={habits} />
      </section>

      {/* Life Pillar Balance */}
      <section className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Life Pillar Balance
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            30-day execution rate alongside your latest Guided Weekly Review ratings.
          </p>
        </div>
        <PillarBalanceVisual
          pillars={pillars}
          challenges={challenges}
          habits={habits}
          latestReview={latestReview}
        />
      </section>
    </div>
  );
}
