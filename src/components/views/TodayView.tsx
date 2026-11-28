import { ArrowRight, Bell, BellOff, Check, Clock, Flame, Plus, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BrowserNotificationPermission } from '../../hooks/useHabitReminders';
import {
  Challenge,
  Habit,
  LifePillar,
  NavTab,
  WeeklyReview,
} from '../../types/daycount';
import {
  computeStreaks,
  formatDayNumber,
  formatFullDate,
  formatTime12h,
  formatWeekdayShort,
  getChallengeProgress,
  getRecentDateKeys,
  getTodayKey,
  getWeekStartKey,
} from '../../utils/dates';
import { PILLAR_COLORS } from '../../utils/pillars';
import { ProgressRing } from '../charts/ProgressRing';
import { PillarIcon } from '../ui/PillarIcon';

interface TodayViewProps {
  pillars: LifePillar[];
  challenges: Challenge[];
  habits: Habit[];
  weeklyReviews: WeeklyReview[];
  dueReminders: Habit[];
  notificationPermission: BrowserNotificationPermission;
  onRequestNotificationPermission: () => Promise<BrowserNotificationPermission>;
  onDismissReminder: (habitId: string, reminderTime?: string) => void;
  onSendTestNotification: () => boolean;
  onSetHabitReminder: (habitId: string, reminderTime?: string) => void;
  onToggleChallengeDate: (challengeId: string, dateKey: string) => void;
  onToggleHabitDate: (habitId: string, dateKey: string) => void;
  onOpenChallengeDetail: (challenge: Challenge) => void;
  onCreateChallenge: () => void;
  onCreateHabit: () => void;
  onNavigate: (tab: NavTab) => void;
}

export function TodayView({
  pillars,
  challenges,
  habits,
  weeklyReviews,
  dueReminders,
  notificationPermission,
  onRequestNotificationPermission,
  onDismissReminder,
  onSendTestNotification,
  onSetHabitReminder,
  onToggleChallengeDate,
  onToggleHabitDate,
  onOpenChallengeDetail,
  onCreateChallenge,
  onCreateHabit,
  onNavigate,
}: TodayViewProps) {
  const todayKey = getTodayKey();
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [editingReminderHabitId, setEditingReminderHabitId] = useState<string | null>(null);
  const [reminderTimeDraft, setReminderTimeDraft] = useState<string>('08:30');
  const [testAlertNotice, setTestAlertNotice] = useState<string | null>(null);
  const recentDates = useMemo(() => getRecentDateKeys(7, todayKey), [todayKey]);

  const pillarMap = useMemo(() => {
    const map = new Map<string, LifePillar>();
    pillars.forEach((p) => map.set(p.id, p));
    return map;
  }, [pillars]);

  const activeChallenges = useMemo(
    () =>
      challenges
        .filter((c) => !c.archived)
        .map((c) => ({
          challenge: c,
          progress: getChallengeProgress(
            c.startDate,
            c.durationDays,
            c.completedDates,
            todayKey
          ),
        }))
        .filter((item) => !item.progress.isCompleted && !item.progress.isUpcoming),
    [challenges, todayKey]
  );

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived),
    [habits]
  );

  const challengesDoneOnSelected = activeChallenges.filter((item) =>
    item.challenge.completedDates.includes(selectedDate)
  ).length;

  const habitsDoneOnSelected = activeHabits.filter((h) =>
    h.completedDates.includes(selectedDate)
  ).length;

  const topActiveStreak = useMemo(() => {
    const allStreaks = [
      ...activeChallenges.map((c) => c.progress.currentStreak),
      ...activeHabits.map((h) => computeStreaks(h.completedDates, todayKey).current),
    ];
    return allStreaks.reduce((max, s) => Math.max(max, s), 0);
  }, [activeChallenges, activeHabits, todayKey]);

  const currentWeekStart = getWeekStartKey(todayKey);
  const hasThisWeeksReview = weeklyReviews.some(
    (r) => r.weekStartDate === currentWeekStart
  );

  return (
    <div className="space-y-6">
      {/* Top Date Strip & Overview */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {selectedDate === todayKey ? 'Today' : 'Selected Day'} ·{' '}
            {formatFullDate(selectedDate)}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1 text-balance">
            Daily Check-In
          </h1>
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          role="tablist"
          aria-label="Recent 7 days"
        >
          {recentDates.map((dateKey) => {
            const isSelected = dateKey === selectedDate;
            const isToday = dateKey === todayKey;
            return (
              <button
                key={dateKey}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedDate(dateKey)}
                className={`min-h-[48px] min-w-[46px] px-2.5 py-1.5 rounded-xl flex flex-col items-center justify-center border transition-colors shrink-0 ${
                  isSelected
                    ? 'bg-slate-900 dark:bg-blue-500 border-slate-900 dark:border-blue-500 text-white'
                    : 'bg-white dark:bg-[#131C31] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] font-medium uppercase opacity-80">
                  {formatWeekdayShort(dateKey)}
                </span>
                <span className="font-mono text-sm font-semibold tabular-nums">
                  {formatDayNumber(dateKey)}
                </span>
                {isToday && (
                  <span
                    className={`w-1 h-1 rounded-full mt-0.5 ${
                      isSelected ? 'bg-white' : 'bg-blue-600 dark:bg-blue-400'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Visual Habit Reminder Alerts */}
      {dueReminders.length > 0 && (
        <section
          aria-label="Due habit reminders"
          className="bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/70 rounded-2xl p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
              <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h2 className="text-sm font-semibold">
                Habit Reminder{dueReminders.length === 1 ? '' : 's'} Due Today
              </h2>
            </div>
            <span className="font-mono text-xs tabular-nums text-amber-800 dark:text-amber-300">
              {dueReminders.length} pending
            </span>
          </div>

          <div className="divide-y divide-amber-200/70 dark:divide-amber-900/50">
            {dueReminders.map((habit) => (
              <div
                key={habit.id}
                className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {habit.title}
                  </div>
                  <div className="text-xs text-amber-800 dark:text-amber-300 font-mono tabular-nums">
                    Scheduled for {habit.reminderTime ? formatTime12h(habit.reminderTime) : 'today'}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleHabitDate(habit.id, todayKey)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Check In
                  </button>
                  <button
                    type="button"
                    onClick={() => onDismissReminder(habit.id, habit.reminderTime)}
                    aria-label={`Dismiss reminder for ${habit.title}`}
                    className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl border border-amber-300 dark:border-amber-800 text-xs font-medium text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 inline-flex items-center justify-center whitespace-nowrap"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Compact KPI Row */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Challenges
          </div>
          <div className="mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {challengesDoneOnSelected}/{activeChallenges.length}
          </div>
        </div>
        <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Habits
          </div>
          <div className="mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {habitsDoneOnSelected}/{activeHabits.length}
          </div>
        </div>
        <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Top Streak
          </div>
          <div className="mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            {topActiveStreak}d
          </div>
        </div>
      </div>

      {/* Main Adaptive Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Active Challenges Column */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Active Challenges
            </h2>
            <button
              type="button"
              onClick={onCreateChallenge}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              New Challenge
            </button>
          </div>

          {activeChallenges.length === 0 ? (
            <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-3">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                No active 30, 60, or 90-day challenges yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Launch a structured sprint to track your daily streak and day-by-day grid.
              </p>
              <button
                type="button"
                onClick={onCreateChallenge}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Start First Challenge
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {activeChallenges.map(({ challenge, progress }) => {
                const pillar = pillarMap.get(challenge.pillarId);
                const palette = pillar
                  ? PILLAR_COLORS[pillar.colorKey]
                  : PILLAR_COLORS.cobalt;
                const isDoneOnSelected =
                  challenge.completedDates.includes(selectedDate);
                const canLogOnSelected = selectedDate >= challenge.startDate;

                return (
                  <div
                    key={challenge.id}
                    className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenChallengeDetail(challenge)}
                      className="flex items-center gap-4 text-left min-w-0 flex-1 group"
                    >
                      <ProgressRing
                        value={progress.completionPct}
                        size={56}
                        strokeWidth={5}
                        strokeClassName={palette.ring}
                        label={`${progress.currentDay}/${challenge.durationDays}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className={`${palette.text} font-medium`}>
                            {pillar?.name ?? 'General'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {challenge.durationDays}d sprint
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mt-0.5">
                          {challenge.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                          {progress.currentStreak}d streak · {progress.daysRemaining}d left
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={!canLogOnSelected}
                        onClick={() =>
                          onToggleChallengeDate(challenge.id, selectedDate)
                        }
                        className={`min-h-[44px] w-full sm:w-auto px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                          !canLogOnSelected
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                            : isDoneOnSelected
                              ? 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white'
                              : 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        {isDoneOnSelected ? 'Logged' : 'Check In'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Daily Habits + Weekly Review Prompt Column */}
        <section className="lg:col-span-5 space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Daily Habits
              </h2>
              <div className="flex items-center gap-1.5">
                {notificationPermission === 'default' && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await onRequestNotificationPermission();
                      if (res === 'granted') {
                        setTestAlertNotice('Browser alerts enabled.');
                        window.setTimeout(() => setTestAlertNotice(null), 3000);
                      }
                    }}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Enable Alerts
                  </button>
                )}

                {notificationPermission === 'granted' && (
                  <button
                    type="button"
                    onClick={() => {
                      const sent = onSendTestNotification();
                      setTestAlertNotice(
                        sent ? 'Test browser alert sent.' : 'Visual alerts active in TodayView.'
                      );
                      window.setTimeout(() => setTestAlertNotice(null), 3000);
                    }}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Alerts On
                  </button>
                )}

                {(notificationPermission === 'denied' ||
                  notificationPermission === 'unsupported') && (
                  <span className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 px-2">
                    <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
                    In-app alerts
                  </span>
                )}

                <button
                  type="button"
                  onClick={onCreateHabit}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Habit
                </button>
              </div>
            </div>

            {testAlertNotice && (
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400" role="status">
                {testAlertNotice}
              </p>
            )}

            {activeHabits.length === 0 ? (
              <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-3">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  No daily habits configured
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add recurring routines linked to your Life Pillars.
                </p>
                <button
                  type="button"
                  onClick={onCreateHabit}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Create Habit
                </button>
              </div>
            ) : (
              <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                {activeHabits.map((habit) => {
                  const pillar = pillarMap.get(habit.pillarId);
                  const palette = pillar
                    ? PILLAR_COLORS[pillar.colorKey]
                    : PILLAR_COLORS.cobalt;
                  const isDone = habit.completedDates.includes(selectedDate);
                  const streak = computeStreaks(habit.completedDates, todayKey);
                  const isEditingReminder = editingReminderHabitId === habit.id;

                  return (
                    <div key={habit.id} className="transition-colors">
                      <div className="px-4 py-3 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <button
                          type="button"
                          onClick={() => onToggleHabitDate(habit.id, selectedDate)}
                          className="flex-1 min-h-[44px] flex items-center gap-3 min-w-0 text-left"
                        >
                          <span
                            className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                              isDone
                                ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-500 text-white'
                                : 'border-slate-300 dark:border-slate-600 bg-transparent'
                            }`}
                          >
                            {isDone && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <div className="min-w-0">
                            <div
                              className={`text-sm font-medium truncate ${
                                isDone
                                  ? 'text-slate-500 dark:text-slate-400 line-through'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {habit.title}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                              <span className={`inline-flex items-center gap-1 ${palette.text}`}>
                                {pillar && (
                                  <PillarIcon
                                    iconKey={pillar.iconKey}
                                    className="w-3 h-3"
                                  />
                                )}
                                {pillar?.name ?? 'General'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {streak.current}d streak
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
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (isEditingReminder) {
                              setEditingReminderHabitId(null);
                            } else {
                              setEditingReminderHabitId(habit.id);
                              setReminderTimeDraft(habit.reminderTime ?? '08:30');
                            }
                          }}
                          aria-label={
                            habit.reminderTime
                              ? `Edit reminder time for ${habit.title}`
                              : `Set reminder time for ${habit.title}`
                          }
                          title={
                            habit.reminderTime
                              ? `Reminder set for ${formatTime12h(habit.reminderTime)}`
                              : 'Set daily reminder time'
                          }
                          className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            habit.reminderTime || isEditingReminder
                              ? 'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40'
                              : 'text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Clock className="w-4 h-4" />
                        </button>
                      </div>

                      {isEditingReminder && (
                        <div className="px-4 pb-3.5 pt-1 flex flex-wrap items-center gap-2 bg-slate-50/70 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800">
                          <label
                            htmlFor={`inline-reminder-${habit.id}`}
                            className="text-xs font-medium text-slate-600 dark:text-slate-400"
                          >
                            Remind at
                          </label>
                          <input
                            id={`inline-reminder-${habit.id}`}
                            type="time"
                            value={reminderTimeDraft}
                            onChange={(e) => setReminderTimeDraft(e.target.value)}
                            className="min-h-[40px] px-2.5 py-1 rounded-xl bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onSetHabitReminder(habit.id, reminderTimeDraft);
                              setEditingReminderHabitId(null);
                            }}
                            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 text-white text-xs font-medium whitespace-nowrap"
                          >
                            Save
                          </button>
                          {habit.reminderTime && (
                            <button
                              type="button"
                              onClick={() => {
                                onSetHabitReminder(habit.id, undefined);
                                setEditingReminderHabitId(null);
                              }}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 whitespace-nowrap"
                            >
                              Clear
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditingReminderHabitId(null)}
                            aria-label="Cancel reminder edit"
                            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 ml-auto"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Weekly Review Prompt Card */}
          <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Guided Weekly Review
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {hasThisWeeksReview
                    ? 'Completed for this week. You can update scores or review past reflections anytime.'
                    : 'Score your Life Pillars, capture wins, and set next week’s focus.'}
                </p>
              </div>
              <Sparkles
                className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              onClick={() => onNavigate('review')}
              className="min-h-[44px] w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              {hasThisWeeksReview ? 'Open Weekly Review' : 'Start This Week’s Review'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
