import React, { useEffect, useState } from 'react';
import { Habit, LifePillar } from '../../types/daycount';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';

interface HabitFormSheetProps {
  open: boolean;
  onClose: () => void;
  pillars: LifePillar[];
  initialHabit?: Habit | null;
  onSave: (data: {
    id?: string;
    title: string;
    pillarId: string;
    targetPerWeek: number;
    reminderTime?: string;
  }) => void;
}

export function HabitFormSheet({
  open,
  onClose,
  pillars,
  initialHabit,
  onSave,
}: HabitFormSheetProps) {
  const [title, setTitle] = useState('');
  const [pillarId, setPillarId] = useState('');
  const [targetPerWeek, setTargetPerWeek] = useState(7);
  const [reminderTime, setReminderTime] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialHabit) {
      setTitle(initialHabit.title);
      setPillarId(initialHabit.pillarId);
      setTargetPerWeek(initialHabit.targetPerWeek);
      setReminderTime(initialHabit.reminderTime ?? '');
    } else {
      setTitle('');
      setPillarId(pillars[0]?.id ?? '');
      setTargetPerWeek(7);
      setReminderTime('');
    }
    setError('');
  }, [open, initialHabit, pillars]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a habit name.');
      return;
    }
    onSave({
      id: initialHabit?.id,
      title: title.trim(),
      pillarId: pillarId || pillars[0]?.id || '',
      targetPerWeek,
      reminderTime: reminderTime.trim() || undefined,
    });
    onClose();
  };

  return (
    <AdaptiveSheet
      open={open}
      onClose={onClose}
      title={initialHabit ? 'Edit Habit' : 'New Daily Habit'}
      subtitle="Link your daily practice to a Life Pillar."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="habit-title"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Habit Name
          </label>
          <input
            id="habit-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., 2.5L Water Before Dinner"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
          />
        </div>

        <div>
          <label
            htmlFor="habit-pillar"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Life Pillar
          </label>
          <select
            id="habit-pillar"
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
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Weekly Target
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {targetPerWeek} days / week
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setTargetPerWeek(num)}
                className={`min-h-[44px] rounded-xl font-mono text-sm font-semibold tabular-nums border transition-colors ${
                  targetPerWeek === num
                    ? 'bg-blue-600 border-blue-600 text-white dark:bg-blue-500 dark:border-blue-500'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="habit-reminder-time"
              className="text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Daily Reminder Time (Optional)
            </label>
            {reminderTime && (
              <button
                type="button"
                onClick={() => setReminderTime('')}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              >
                Clear
              </button>
            )}
          </div>
          <input
            id="habit-reminder-time"
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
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
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white text-sm font-medium whitespace-nowrap"
          >
            {initialHabit ? 'Save Habit' : 'Add Habit'}
          </button>
        </div>
      </form>
    </AdaptiveSheet>
  );
}
