import { useMemo, useState } from 'react';
import { Challenge, Habit } from '../../types/daycount';
import {
  formatFullDate,
  getRecentDateKeys,
  getTodayKey,
  parseDateKey,
} from '../../utils/dates';

interface ActivityHeatmapProps {
  challenges: Challenge[];
  habits: Habit[];
}

interface HeatCell {
  dateKey: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  dayOfWeek: number; // 0=Mon..6=Sun
}

export function ActivityHeatmap({ challenges, habits }: ActivityHeatmapProps) {
  const todayKey = getTodayKey();
  const [selectedCell, setSelectedCell] = useState<HeatCell | null>(null);

  const { weeks, totalActions, activeDays } = useMemo(() => {
    const keys = getRecentDateKeys(91, todayKey);
    const activeHabitsCount = Math.max(1, habits.filter((h) => !h.archived).length);
    const maxBaseline = Math.max(3, activeHabitsCount + 2);

    const cells: HeatCell[] = keys.map((dateKey) => {
      let count = 0;
      challenges.forEach((c) => {
        if (c.completedDates.includes(dateKey)) count += 1;
      });
      habits.forEach((h) => {
        if (h.completedDates.includes(dateKey)) count += 1;
      });

      const ratio = count / maxBaseline;
      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (count > 0 && ratio < 0.28) level = 1;
      else if (ratio >= 0.28 && ratio < 0.55) level = 2;
      else if (ratio >= 0.55 && ratio < 0.85) level = 3;
      else if (ratio >= 0.85) level = 4;

      const jsDay = parseDateKey(dateKey).getDay();
      const monIndex = jsDay === 0 ? 6 : jsDay - 1;
      return { dateKey, count, level, dayOfWeek: monIndex };
    });

    // Group into columns of weeks (Mon..Sun)
    const grouped: (HeatCell | null)[][] = [];
    let currentCol: (HeatCell | null)[] = Array(7).fill(null);

    cells.forEach((cell, idx) => {
      if (idx > 0 && cell.dayOfWeek === 0) {
        grouped.push(currentCol);
        currentCol = Array(7).fill(null);
      }
      currentCol[cell.dayOfWeek] = cell;
    });
    grouped.push(currentCol);

    return {
      weeks: grouped,
      totalActions: cells.reduce((s, c) => s + c.count, 0),
      activeDays: cells.filter((c) => c.count > 0).length,
    };
  }, [challenges, habits, todayKey]);

  const levelClasses: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: 'bg-slate-100 dark:bg-slate-800/80',
    1: 'bg-emerald-200 dark:bg-emerald-950',
    2: 'bg-emerald-400 dark:bg-emerald-800',
    3: 'bg-emerald-500 dark:bg-emerald-600',
    4: 'bg-emerald-600 dark:bg-emerald-400',
  };

  const weekdayLabels = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div>
          {selectedCell ? (
            <span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {formatFullDate(selectedCell.dateKey)}
              </span>{' '}
              <span aria-hidden="true">·</span>{' '}
              <span className="font-mono tabular-nums">
                {selectedCell.count} check-in{selectedCell.count === 1 ? '' : 's'}
              </span>
            </span>
          ) : (
            <span>
              <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                {totalActions}
              </span>{' '}
              check-ins across{' '}
              <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                {activeDays}
              </span>{' '}
              active days (last 90 days)
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5" aria-label="Activity intensity legend">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className={`w-3 h-3 rounded-[3px] ${levelClasses[lvl]}`}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-start gap-2">
          <div className="grid grid-rows-7 gap-1 pt-0.5 pr-1 text-[10px] font-mono text-slate-400 dark:text-slate-500">
            {weekdayLabels.map((lbl, idx) => (
              <div key={idx} className="h-3.5 leading-[14px]">
                {lbl}
              </div>
            ))}
          </div>
          <div className="flex gap-1">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-1">
                {week.map((cell, dIdx) =>
                  cell ? (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onMouseEnter={() => setSelectedCell(cell)}
                      onClick={() => setSelectedCell(cell)}
                      aria-label={`${formatFullDate(cell.dateKey)}: ${cell.count} check-ins`}
                      className={`w-3.5 h-3.5 rounded-[3px] transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-blue-600 ${levelClasses[cell.level]} ${
                        selectedCell?.dateKey === cell.dateKey
                          ? 'ring-2 ring-slate-900 dark:ring-white'
                          : ''
                      }`}
                    />
                  ) : (
                    <div key={`empty-${wIdx}-${dIdx}`} className="w-3.5 h-3.5" />
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
