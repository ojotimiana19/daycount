import { Award, CheckCircle2, Flame, Lock, Target } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BadgeCategory, EvaluatedBadge } from '../../types/daycount';
import { formatShortDate } from '../../utils/dates';

interface BadgesViewProps {
  badges: EvaluatedBadge[];
}

type BadgeFilter = 'all' | 'unlocked' | 'locked';

export function BadgesView({ badges }: BadgesViewProps) {
  const [filter, setFilter] = useState<BadgeFilter>('all');

  const unlockedCount = useMemo(
    () => badges.filter((b) => b.unlocked).length,
    [badges]
  );

  const filtered = useMemo(() => {
    if (filter === 'unlocked') return badges.filter((b) => b.unlocked);
    if (filter === 'locked') return badges.filter((b) => !b.unlocked);
    return badges;
  }, [badges, filter]);

  const categoryIcon = (category: BadgeCategory) => {
    switch (category) {
      case 'streaks':
        return Flame;
      case 'challenges':
        return Target;
      case 'habits':
        return CheckCircle2;
      case 'reflection':
      default:
        return Award;
    }
  };

  const categoryLabel = (category: BadgeCategory) => {
    switch (category) {
      case 'streaks':
        return 'Streaks';
      case 'challenges':
        return 'Challenges';
      case 'habits':
        return 'Habits';
      case 'reflection':
        return 'Reflection';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Milestone Badges
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
              {unlockedCount} of {badges.length}
            </span>{' '}
            milestones unlocked through real check-ins, streaks, and reviews.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start sm:self-auto">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'unlocked', label: 'Unlocked' },
              { id: 'locked', label: 'In Progress' },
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
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((badge) => {
          const Icon = categoryIcon(badge.category);
          const pct = Math.min(
            100,
            Math.round((badge.currentValue / Math.max(1, badge.targetValue)) * 100)
          );

          return (
            <div
              key={badge.id}
              className={`bg-white dark:bg-[#131C31] border rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                badge.unlocked
                  ? 'border-slate-200 dark:border-slate-700'
                  : 'border-slate-200/80 dark:border-slate-800/80 opacity-85'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    badge.unlocked
                      ? 'bg-blue-600/10 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {badge.unlocked ? (
                    <Icon className="w-5 h-5" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{categoryLabel(badge.category)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{badge.requirementLabel}</span>
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {badge.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span
                    className={
                      badge.unlocked
                        ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                        : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    {badge.unlocked
                      ? badge.unlockedAt
                        ? `Unlocked ${formatShortDate(badge.unlockedAt)}`
                        : 'Unlocked'
                      : 'In Progress'}
                  </span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {badge.currentValue}/{badge.targetValue}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      badge.unlocked
                        ? 'bg-emerald-600 dark:bg-emerald-500'
                        : 'bg-blue-600 dark:bg-blue-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
