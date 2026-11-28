import React, { useEffect, useState } from 'react';
import { Challenge, ChallengeDuration, LifePillar } from '../../types/daycount';
import { getTodayKey } from '../../utils/dates';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';

interface ChallengeFormSheetProps {
  open: boolean;
  onClose: () => void;
  pillars: LifePillar[];
  initialChallenge?: Challenge | null;
  onSave: (data: {
    id?: string;
    title: string;
    pillarId: string;
    durationDays: ChallengeDuration;
    startDate: string;
    dailyRule: string;
  }) => void;
}

export function ChallengeFormSheet({
  open,
  onClose,
  pillars,
  initialChallenge,
  onSave,
}: ChallengeFormSheetProps) {
  const [title, setTitle] = useState('');
  const [pillarId, setPillarId] = useState('');
  const [durationDays, setDurationDays] = useState<ChallengeDuration>(30);
  const [startDate, setStartDate] = useState(getTodayKey());
  const [dailyRule, setDailyRule] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialChallenge) {
      setTitle(initialChallenge.title);
      setPillarId(initialChallenge.pillarId);
      setDurationDays(initialChallenge.durationDays);
      setStartDate(initialChallenge.startDate);
      setDailyRule(initialChallenge.dailyRule);
    } else {
      setTitle('');
      setPillarId(pillars[0]?.id ?? '');
      setDurationDays(30);
      setStartDate(getTodayKey());
      setDailyRule('');
    }
    setError('');
  }, [open, initialChallenge, pillars]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a challenge title.');
      return;
    }
    if (!pillarId) {
      setError('Please choose a Life Pillar.');
      return;
    }
    onSave({
      id: initialChallenge?.id,
      title: title.trim(),
      pillarId,
      durationDays,
      startDate,
      dailyRule: dailyRule.trim() || 'Complete your daily commitment before midnight.',
    });
    onClose();
  };

  return (
    <AdaptiveSheet
      open={open}
      onClose={onClose}
      title={initialChallenge ? 'Edit Challenge' : 'New DayCount Challenge'}
      subtitle="Commit to a focused 30, 60, or 90-day sprint."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="challenge-title"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Challenge Title
          </label>
          <input
            id="challenge-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., 30-Day Morning Run & Mobility"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
          />
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Duration
          </span>
          <div className="grid grid-cols-3 gap-2">
            {([30, 60, 90] as const).map((days) => {
              const active = durationDays === days;
              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => setDurationDays(days)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-semibold font-mono tabular-nums transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white dark:bg-blue-500 dark:border-blue-500'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {days} Days
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="challenge-pillar"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Life Pillar
            </label>
            <select
              id="challenge-pillar"
              value={pillarId}
              onChange={(e) => setPillarId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
            >
              {pillars.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="challenge-start"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Start Date
            </label>
            <input
              id="challenge-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="challenge-rule"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Daily Rule
          </label>
          <textarea
            id="challenge-rule"
            rows={2}
            value={dailyRule}
            onChange={(e) => setDailyRule(e.target.value)}
            placeholder="Define what counts as a completed day..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
          />
        </div>

        {error && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            {initialChallenge ? 'Save Changes' : 'Start Challenge'}
          </button>
        </div>
      </form>
    </AdaptiveSheet>
  );
}
