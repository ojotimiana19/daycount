import { Check, Flame, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Habit, LifePillar } from '../../types/daycount';
import {
  computeStreaks,
  formatDayNumber,
  formatTime12h,
  formatWeekdayShort,
  getRecentDateKeys,
  getTodayKey,
  getWeekStartKey,
} from '../../utils/dates';
import { PILLAR_COLORS } from '../../utils/pillars';
import { PillarIcon } from '../ui/PillarIcon';

interface HabitsViewProps {
  habits: Habit[];
  pillars: LifePillar[];
  onToggleHabitDate: (habitId: string, dateKey: string) => void;
  onCreateHabit: () => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
}

export function HabitsView({
  habits,
  pillars,
  onToggleHabitDate,
  onCreateHabit,
  onEditHabit,
  onDeleteHabit,
}: HabitsViewProps) {
  const todayKey = getTodayKey();
  const weekStartKey = getWeekStartKey(todayKey);
  const last7Keys = useMemo(() => getRecentDateKeys(7, todayKey), [todayKey]);
  const [selectedPillarId, setSelectedPillarId] = useState<string>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const pillarMap = useMemo(() => {
    const map = new Map<string, LifePillar>();
    pillars.forEach((p) => map.set(p.id, p));
    return map;
  }, [pillars]);

  const filteredHabits = useMemo(() => {
    return habits.filter((h) => {
      if (h.archived) return false;
      if (selectedPillarId === 'all') return true;
      return h.pillarId === selectedPillarId;
    });
  }, [habits, selectedPillarId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Habits
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tap any day across the last 7 days to log consistency and sustain your streak.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateHabit}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Habit
        </button>
      </div>

      {/* Pillar Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedPillarId('all')}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
            selectedPillarId === 'all'
              ? 'bg-slate-900 dark:bg-blue-500 border-slate-900 dark:border-blue-500 text-white'
              : 'bg-white dark:bg-[#131C31] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
          }`}
        >
          All Pillars
        </button>
        {pillars.map((p) => {
          const active = selectedPillarId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPillarId(p.id)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 dark:bg-blue-500 border-slate-900 dark:border-blue-500 text-white'
                  : 'bg-white dark:bg-[#131C31] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              <PillarIcon iconKey={p.iconKey} className="w-3.5 h-3.5" />
              {p.name}
            </button>
          );
        })}
      </div>

      {filteredHabits.length === 0 ? (
        <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No habits in this view yet
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Add a daily or weekly habit linked to a Life Pillar to begin tracking streaks.
          </p>
          <button
            type="button"
            onClick={onCreateHabit}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Habit
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHabits.map((habit) => {
            const pillar = pillarMap.get(habit.pillarId);
            const palette = pillar
              ? PILLAR_COLORS[pillar.colorKey]
              : PILLAR_COLORS.cobalt;
            const streaks = computeStreaks(habit.completedDates, todayKey);
            const thisWeekCount = habit.completedDates.filter(
              (d) => d >= weekStartKey && d <= todayKey
            ).length;

            return (
              <div
                key={habit.id}
                className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className={`inline-flex items-center gap-1 font-medium ${palette.text}`}>
                      {pillar && (
                        <PillarIcon iconKey={pillar.iconKey} className="w-3.5 h-3.5" />
                      )}
                      {pillar?.name ?? 'General'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {thisWeekCount}/{habit.targetPerWeek} this week
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      {streaks.current}d streak (best {streaks.best}d)
                    </span>
                    {habit.reminderTime && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400">
                          {formatTime12h(habit.reminderTime)}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {habit.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
                  {/* 7-Day Interactive Strip */}
                  <div className="flex items-center gap-1.5">
                    {last7Keys.map((dateKey) => {
                      const done = habit.completedDates.includes(dateKey);
                      return (
                        <button
                          key={dateKey}
                          type="button"
                          onClick={() => onToggleHabitDate(habit.id, dateKey)}
                          aria-label={`${habit.title} on ${dateKey}: ${done ? 'completed' : 'incomplete'}`}
                          className={`min-h-[44px] min-w-[38px] sm:min-w-[42px] px-1.5 py-1 rounded-xl border flex flex-col items-center justify-center transition-colors ${
                            done
                              ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-500 text-white'
                              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-blue-500'
                          }`}
                        >
                          <span className="text-[9px] font-medium uppercase leading-none">
                            {formatWeekdayShort(dateKey)}
                          </span>
                          <span className="mt-1">
                            {done ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <span className="font-mono text-[11px] tabular-nums">
                                {formatDayNumber(dateKey)}
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditHabit(habit)}
                      aria-label={`Edit ${habit.title}`}
                      className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {confirmDeleteId === habit.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteHabit(habit.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-red-600 text-white text-xs font-medium whitespace-nowrap"
                      >
                        Delete
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(habit.id)}
                        aria-label={`Delete ${habit.title}`}
                        className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
