import { Calendar, Check, Flame, Grid3X3, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Challenge, LifePillar } from '../../types/daycount';
import {
  formatShortDate,
  getChallengeProgress,
  getTodayKey,
} from '../../utils/dates';
import { PILLAR_COLORS } from '../../utils/pillars';
import { ProgressRing } from '../charts/ProgressRing';

interface ChallengesViewProps {
  challenges: Challenge[];
  pillars: LifePillar[];
  onToggleChallengeDate: (challengeId: string, dateKey: string) => void;
  onOpenDetail: (challenge: Challenge) => void;
  onCreateChallenge: () => void;
}

type ChallengeFilter = 'active' | 'completed' | 'all';

export function ChallengesView({
  challenges,
  pillars,
  onToggleChallengeDate,
  onOpenDetail,
  onCreateChallenge,
}: ChallengesViewProps) {
  const todayKey = getTodayKey();
  const [filter, setFilter] = useState<ChallengeFilter>('active');

  const pillarMap = useMemo(() => {
    const map = new Map<string, LifePillar>();
    pillars.forEach((p) => map.set(p.id, p));
    return map;
  }, [pillars]);

  const enriched = useMemo(() => {
    return challenges
      .filter((c) => !c.archived)
      .map((c) => ({
        challenge: c,
        progress: getChallengeProgress(
          c.startDate,
          c.durationDays,
          c.completedDates,
          todayKey
        ),
      }));
  }, [challenges, todayKey]);

  const filtered = useMemo(() => {
    if (filter === 'active') {
      return enriched.filter((item) => !item.progress.isCompleted);
    }
    if (filter === 'completed') {
      return enriched.filter((item) => item.progress.isCompleted);
    }
    return enriched;
  }, [enriched, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            30 / 60 / 90-Day Challenges
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Structured multi-week commitments with day-by-day completion grids.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateChallenge}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Challenge
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {(
          [
            { id: 'active', label: 'Active' },
            { id: 'completed', label: 'Completed' },
            { id: 'all', label: 'All' },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-[#131C31] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No {filter === 'all' ? '' : filter} challenges found
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Create a 30, 60, or 90-day sprint to track daily completion, notes, and milestone badges.
          </p>
          <button
            type="button"
            onClick={onCreateChallenge}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Create Challenge
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(({ challenge, progress }) => {
            const pillar = pillarMap.get(challenge.pillarId);
            const palette = pillar
              ? PILLAR_COLORS[pillar.colorKey]
              : PILLAR_COLORS.cobalt;
            const isDoneToday = challenge.completedDates.includes(todayKey);

            return (
              <div
                key={challenge.id}
                className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className={`${palette.text} font-medium truncate`}>
                          {pillar?.name ?? 'General'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums shrink-0">
                          {challenge.durationDays} Days
                        </span>
                      </div>
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1 leading-snug">
                        {challenge.title}
                      </h2>
                    </div>

                    <ProgressRing
                      value={progress.completionPct}
                      size={52}
                      strokeWidth={5}
                      strokeClassName={palette.ring}
                      label={`${progress.completionPct}%`}
                    />
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {challenge.dailyRule}
                  </p>

                  {/* Mini progress bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      <span>
                        Day {progress.currentDay} of {challenge.durationDays}
                      </span>
                      <span>
                        {progress.completedCount} logged
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${palette.dot}`}
                        style={{ width: `${progress.completionPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      {progress.currentStreak}d streak
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatShortDate(challenge.startDate)} –{' '}
                      {formatShortDate(progress.endDate)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(challenge)}
                    className="min-h-[44px] flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Grid3X3 className="w-3.5 h-3.5" />
                    Day Grid
                  </button>

                  {!progress.isCompleted && !progress.isUpcoming && (
                    <button
                      type="button"
                      onClick={() => onToggleChallengeDate(challenge.id, todayKey)}
                      className={`min-h-[44px] flex-1 px-3 py-2 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                        isDoneToday
                          ? 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white'
                          : 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {isDoneToday ? 'Done Today' : 'Log Today'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
