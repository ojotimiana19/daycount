import { ArrowLeft, ArrowRight, Check, History, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Challenge,
  Habit,
  LifePillar,
  WeeklyReview,
} from '../../types/daycount';
import {
  addDays,
  formatShortDate,
  getRecentDateKeys,
  getTodayKey,
  getWeekStartKey,
} from '../../utils/dates';
import { PILLAR_COLORS } from '../../utils/pillars';
import { PillarIcon } from '../ui/PillarIcon';

interface WeeklyReviewViewProps {
  pillars: LifePillar[];
  challenges: Challenge[];
  habits: Habit[];
  weeklyReviews: WeeklyReview[];
  onSaveReview: (input: Omit<WeeklyReview, 'id' | 'completedAt'>) => void;
}

export function WeeklyReviewView({
  pillars,
  challenges,
  habits,
  weeklyReviews,
  onSaveReview,
}: WeeklyReviewViewProps) {
  const todayKey = getTodayKey();
  const currentWeekStart = getWeekStartKey(todayKey);

  const [mode, setMode] = useState<'wizard' | 'archive'>('wizard');
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedWeekStart, setSelectedWeekStart] = useState(currentWeekStart);

  const existingReview = useMemo(
    () => weeklyReviews.find((r) => r.weekStartDate === selectedWeekStart),
    [weeklyReviews, selectedWeekStart]
  );

  const [pillarScores, setPillarScores] = useState<Record<string, number>>({});
  const [wins, setWins] = useState('');
  const [lessons, setLessons] = useState('');
  const [nextWeekFocus, setNextWeekFocus] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const scores: Record<string, number> = {};
    pillars.forEach((p) => {
      scores[p.id] = existingReview?.pillarScores[p.id] ?? 7;
    });
    setPillarScores(scores);
    setWins(existingReview?.wins ?? '');
    setLessons(existingReview?.lessons ?? '');
    setNextWeekFocus(existingReview?.nextWeekFocus ?? '');
    setSavedNotice(false);
  }, [existingReview, pillars, selectedWeekStart]);

  const weekSnapshot = useMemo(() => {
    const weekEnd = addDays(selectedWeekStart, 6);
    const weekDays = new Set(getRecentDateKeys(7, weekEnd));

    const challengeLogs = challenges.reduce(
      (sum, c) => sum + c.completedDates.filter((d) => weekDays.has(d)).length,
      0
    );
    const habitLogs = habits.reduce(
      (sum, h) => sum + h.completedDates.filter((d) => weekDays.has(d)).length,
      0
    );
    const expectedHabits = habits
      .filter((h) => !h.archived)
      .reduce((sum, h) => sum + h.targetPerWeek, 0);

    const habitAdherence =
      expectedHabits > 0
        ? Math.min(100, Math.round((habitLogs / expectedHabits) * 100))
        : 0;

    return {
      weekEnd,
      challengeLogs,
      habitLogs,
      habitAdherence,
    };
  }, [selectedWeekStart, challenges, habits]);

  const weekOptions = useMemo(() => {
    return [0, -7, -14].map((offset) => {
      const start = addDays(currentWeekStart, offset);
      return {
        start,
        label:
          offset === 0
            ? `This Week (${formatShortDate(start)})`
            : `Week of ${formatShortDate(start)}`,
      };
    });
  }, [currentWeekStart]);

  const handleSave = () => {
    onSaveReview({
      weekStartDate: selectedWeekStart,
      pillarScores,
      wins: wins.trim() || 'Showed up consistently across daily check-ins.',
      lessons: lessons.trim() || 'Noted pacing adjustments for the upcoming week.',
      nextWeekFocus:
        nextWeekFocus.trim() || 'Protect morning habits and stay on challenge pace.',
    });
    setSavedNotice(true);
    setStep(4);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Guided Weekly Review
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Reflect on your week, rate each Life Pillar, and lock in next week’s priority.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('wizard')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              mode === 'wizard'
                ? 'bg-white dark:bg-[#131C31] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Guided Flow
          </button>
          <button
            type="button"
            onClick={() => setMode('archive')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              mode === 'archive'
                ? 'bg-white dark:bg-[#131C31] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Archive ({weeklyReviews.length})
          </button>
        </div>
      </div>

      {mode === 'wizard' ? (
        <div className="space-y-6">
          {/* Step Progress Bar & Week Selector */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {(
                [
                  { id: 1, label: '1. Snapshot' },
                  { id: 2, label: '2. Pillars' },
                  { id: 3, label: '3. Prompts' },
                  { id: 4, label: '4. Summary' },
                ] as const
              ).map((item) => {
                const active = step === item.id;
                const done = step > item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStep(item.id)}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white dark:bg-blue-500 dark:border-blue-500'
                        : done
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400'
                          : 'bg-white dark:bg-[#131C31] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <select
              aria-label="Select week to review"
              value={selectedWeekStart}
              onChange={(e) => {
                setSelectedWeekStart(e.target.value);
                setStep(1);
              }}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            >
              {weekOptions.map((opt) => (
                <option key={opt.start} value={opt.start}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Step Content Card */}
          <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6">
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Week Snapshot ({formatShortDate(selectedWeekStart)} –{' '}
                    {formatShortDate(weekSnapshot.weekEnd)})
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Review your recorded execution before scoring your Life Pillars.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Challenge Check-Ins
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                      {weekSnapshot.challengeLogs}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Habit Logs
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                      {weekSnapshot.habitLogs}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Habit Target Pace
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                      {weekSnapshot.habitAdherence}%
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Life Pillar Pulse Check
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Rate how aligned and fulfilled you felt in each pillar this week (1 = neglected, 10 = thriving).
                  </p>
                </div>

                <div className="space-y-5">
                  {pillars.map((pillar) => {
                    const palette = PILLAR_COLORS[pillar.colorKey];
                    const score = pillarScores[pillar.id] ?? 7;

                    return (
                      <div key={pillar.id} className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className={palette.text}>
                              <PillarIcon
                                iconKey={pillar.iconKey}
                                className="w-4 h-4"
                              />
                            </span>
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {pillar.name}
                            </span>
                          </div>
                          <span className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-slate-100">
                            {score}/10
                          </span>
                        </div>

                        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => {
                            const selected = score === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                onClick={() =>
                                  setPillarScores((prev) => ({
                                    ...prev,
                                    [pillar.id]: val,
                                  }))
                                }
                                className={`min-h-[42px] rounded-xl font-mono text-xs font-semibold tabular-nums border transition-colors ${
                                  selected
                                    ? 'bg-blue-600 border-blue-600 text-white dark:bg-blue-500 dark:border-blue-500'
                                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500'
                                }`}
                              >
                                {val}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Structured Reflection
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Capture what worked, where friction appeared, and one focus for next week.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="review-wins"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    1. Biggest Wins &amp; Highlights
                  </label>
                  <textarea
                    id="review-wins"
                    rows={3}
                    value={wins}
                    onChange={(e) => setWins(e.target.value)}
                    placeholder="What went right this week?"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-lessons"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    2. Friction &amp; Adjustments
                  </label>
                  <textarea
                    id="review-lessons"
                    rows={3}
                    value={lessons}
                    onChange={(e) => setLessons(e.target.value)}
                    placeholder="Where did energy drop or habits slip?"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-next"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    3. Next Week’s Anchor Commitment
                  </label>
                  <textarea
                    id="review-next"
                    rows={2}
                    value={nextWeekFocus}
                    onChange={(e) => setNextWeekFocus(e.target.value)}
                    placeholder="One concrete adjustment for the next 7 days..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      Review Summary · Week of {formatShortDate(selectedWeekStart)}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {savedNotice
                        ? 'Weekly review saved and synced to your Life Pillar Balance chart.'
                        : 'Confirm your pillar scores and notes below, then save your review.'}
                    </p>
                  </div>
                  {savedNotice && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                      <Check className="w-4 h-4" />
                      Saved
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  {pillars.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800"
                    >
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {p.name}
                      </div>
                      <div className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {pillarScores[p.id] ?? 7}/10
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 text-sm">
                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Wins &amp; Highlights
                    </div>
                    <p className="text-slate-900 dark:text-slate-100 mt-0.5">
                      {wins.trim() || 'Showed up consistently across daily check-ins.'}
                    </p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Friction &amp; Adjustments
                    </div>
                    <p className="text-slate-900 dark:text-slate-100 mt-0.5">
                      {lessons.trim() || 'Noted pacing adjustments for the upcoming week.'}
                    </p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Next Week’s Anchor Commitment
                    </div>
                    <p className="text-slate-900 dark:text-slate-100 mt-0.5">
                      {nextWeekFocus.trim() ||
                        'Protect morning habits and stay on challenge pace.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Wizard Footer Navigation */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
                className={`min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
                  step === 1
                    ? 'opacity-40 cursor-not-allowed text-slate-400'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSave}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Check className="w-4 h-4" />
                  {existingReview ? 'Update Review' : 'Complete Review'}
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {weeklyReviews.length === 0 ? (
            <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                No completed weekly reviews yet
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Complete your first Guided Weekly Review to build a reflection history and track Life Pillar pulse trends.
              </p>
              <button
                type="button"
                onClick={() => setMode('wizard')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
              >
                Start Guided Review
              </button>
            </div>
          ) : (
            weeklyReviews.map((review) => {
              const avgScore = (
                Object.values(review.pillarScores).reduce((s, n) => s + n, 0) /
                Math.max(1, Object.values(review.pillarScores).length)
              ).toFixed(1);

              return (
                <article
                  key={review.id}
                  className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        Week of {formatShortDate(review.weekStartDate)} –{' '}
                        {formatShortDate(addDays(review.weekStartDate, 6))}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                        Avg Pillar Pulse {avgScore}/10
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
                    {pillars.map((p) => {
                      const val = review.pillarScores[p.id];
                      if (val === undefined) return null;
                      return (
                        <div key={p.id} className="text-slate-600 dark:text-slate-300">
                          <span>{p.name}:</span>{' '}
                          <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                            {val}/10
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm pt-1">
                    <div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Wins
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                        {review.wins}
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Adjustments
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                        {review.lessons}
                      </p>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Next Week Focus
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                        {review.nextWeekFocus}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
