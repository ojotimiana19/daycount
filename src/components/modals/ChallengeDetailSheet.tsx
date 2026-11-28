import { Check, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Challenge, LifePillar } from '../../types/daycount';
import {
  addDays,
  formatFullDate,
  getChallengeProgress,
  getTodayKey,
} from '../../utils/dates';
import { PILLAR_COLORS } from '../../utils/pillars';
import { ProgressRing } from '../charts/ProgressRing';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';

interface ChallengeDetailSheetProps {
  challenge: Challenge | null;
  pillar?: LifePillar;
  onClose: () => void;
  onToggleDate: (challengeId: string, dateKey: string) => void;
  onSaveDayNote: (challengeId: string, dateKey: string, note: string) => void;
  onEdit: (challenge: Challenge) => void;
  onDelete: (challengeId: string) => void;
}

export function ChallengeDetailSheet({
  challenge,
  pillar,
  onClose,
  onToggleDate,
  onSaveDayNote,
  onEdit,
  onDelete,
}: ChallengeDetailSheetProps) {
  const todayKey = getTodayKey();
  const [selectedDayKey, setSelectedDayKey] = useState<string>(todayKey);
  const [noteDraft, setNoteDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const progress = useMemo(() => {
    if (!challenge) return null;
    return getChallengeProgress(
      challenge.startDate,
      challenge.durationDays,
      challenge.completedDates,
      todayKey
    );
  }, [challenge, todayKey]);

  const days = useMemo(() => {
    if (!challenge) return [];
    const list: {
      dayNumber: number;
      dateKey: string;
      isDone: boolean;
      isToday: boolean;
      isFuture: boolean;
    }[] = [];
    const doneSet = new Set(challenge.completedDates);
    for (let i = 0; i < challenge.durationDays; i++) {
      const dateKey = addDays(challenge.startDate, i);
      list.push({
        dayNumber: i + 1,
        dateKey,
        isDone: doneSet.has(dateKey),
        isToday: dateKey === todayKey,
        isFuture: dateKey > todayKey,
      });
    }
    return list;
  }, [challenge, todayKey]);

  useEffect(() => {
    if (!challenge) return;
    const defaultDay =
      todayKey >= challenge.startDate &&
      todayKey <= addDays(challenge.startDate, challenge.durationDays - 1)
        ? todayKey
        : challenge.startDate;
    setSelectedDayKey(defaultDay);
    setNoteDraft(challenge.dayNotes[defaultDay] ?? '');
    setConfirmDelete(false);
  }, [challenge?.id]);

  useEffect(() => {
    if (!challenge) return;
    setNoteDraft(challenge.dayNotes[selectedDayKey] ?? '');
  }, [selectedDayKey, challenge]);

  if (!challenge || !progress) return null;

  const palette = pillar ? PILLAR_COLORS[pillar.colorKey] : PILLAR_COLORS.cobalt;
  const selectedDayInfo = days.find((d) => d.dateKey === selectedDayKey);

  return (
    <AdaptiveSheet
      open={Boolean(challenge)}
      onClose={onClose}
      title={challenge.title}
      subtitle={`${pillar?.name ?? 'General'} · ${challenge.durationDays}-Day Challenge · Started ${formatFullDate(challenge.startDate)}`}
      maxWidthClass="md:max-w-2xl"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <ProgressRing
              value={progress.completionPct}
              size={64}
              strokeWidth={6}
              strokeClassName={palette.ring}
              label={`${progress.completionPct}%`}
            />
            <div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                Day {progress.currentDay} of {challenge.durationDays}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {progress.completedCount} logged · {progress.currentStreak}d current streak ·{' '}
                {progress.bestStreak}d best
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(challenge);
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </button>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onDelete(challenge.id);
                  onClose();
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-medium whitespace-nowrap"
              >
                Confirm Delete
              </button>
            )}
          </div>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {challenge.dailyRule}
        </p>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {challenge.durationDays}-Day Grid
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Tap any day to inspect or toggle check-in
            </span>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
            {days.map((day) => {
              const isSelected = day.dateKey === selectedDayKey;
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  disabled={day.isFuture}
                  onClick={() => setSelectedDayKey(day.dateKey)}
                  aria-label={`Day ${day.dayNumber}, ${formatFullDate(day.dateKey)}, ${day.isDone ? 'completed' : day.isFuture ? 'upcoming' : 'not logged'}`}
                  className={`min-h-[40px] rounded-xl font-mono text-xs tabular-nums font-medium flex flex-col items-center justify-center border transition-colors ${
                    day.isFuture
                      ? 'bg-slate-50 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800/70 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                      : day.isDone
                        ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-500 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500'
                  } ${
                    isSelected
                      ? 'ring-2 ring-blue-600 dark:ring-blue-400 ring-offset-2 dark:ring-offset-[#131C31]'
                      : ''
                  }`}
                >
                  <span>{day.dayNumber}</span>
                  {day.isToday && !day.isDone && (
                    <span className="text-[9px] leading-none text-blue-600 dark:text-blue-400">
                      Now
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {selectedDayInfo && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Day {selectedDayInfo.dayNumber} · {formatFullDate(selectedDayInfo.dateKey)}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedDayInfo.isDone ? 'Completed' : 'Pending check-in'}
                </div>
              </div>

              {!selectedDayInfo.isFuture && (
                <button
                  type="button"
                  onClick={() => onToggleDate(challenge.id, selectedDayInfo.dateKey)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    selectedDayInfo.isDone
                      ? 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      : 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  {selectedDayInfo.isDone ? 'Mark Incomplete' : 'Log Day Complete'}
                </button>
              )}
            </div>

            <div>
              <label
                htmlFor="day-note-input"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Day Note (Optional)
              </label>
              <div className="flex gap-2">
                <input
                  id="day-note-input"
                  type="text"
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="How did this day feel?"
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                />
                <button
                  type="button"
                  onClick={() =>
                    onSaveDayNote(challenge.id, selectedDayInfo.dateKey, noteDraft)
                  }
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdaptiveSheet>
  );
}
