export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}

export function diffDays(startKey: string, endKey: string): number {
  const a = parseDateKey(startKey);
  const b = parseDateKey(endKey);
  const msPerDay = 86_400_000;
  return Math.round((b.getTime() - a.getTime()) / msPerDay);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function getRecentDateKeys(count: number, endKey: string = getTodayKey()): string[] {
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    result.push(addDays(endKey, -i));
  }
  return result;
}

export function getWeekStartKey(dateKey: string = getTodayKey()): string {
  const d = parseDateKey(dateKey);
  const day = d.getDay(); // 0=Sun, 1=Mon
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return toDateKey(d);
}

export function formatShortDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatFullDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatWeekdayShort(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1);
}

export function formatDayNumber(dateKey: string): string {
  return String(parseDateKey(dateKey).getDate());
}

export function computeStreaks(
  completedDates: string[],
  referenceKey: string = getTodayKey()
): { current: number; best: number } {
  if (completedDates.length === 0) {
    return { current: 0, best: 0 };
  }

  const uniqueSorted = Array.from(new Set(completedDates)).sort();
  const dateSet = new Set(uniqueSorted);

  // Best streak across all logged dates
  let best = 0;
  let run = 0;
  let prevKey: string | null = null;

  for (const key of uniqueSorted) {
    if (prevKey && diffDays(prevKey, key) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prevKey = key;
  }

  // Current streak anchored at referenceKey or yesterday
  const yesterdayKey = addDays(referenceKey, -1);
  let anchor: string | null = null;
  if (dateSet.has(referenceKey)) {
    anchor = referenceKey;
  } else if (dateSet.has(yesterdayKey)) {
    anchor = yesterdayKey;
  }

  let current = 0;
  while (anchor && dateSet.has(anchor)) {
    current += 1;
    anchor = addDays(anchor, -1);
  }

  return { current, best };
}

export function getChallengeProgress(
  startDate: string,
  durationDays: number,
  completedDates: string[],
  referenceKey: string = getTodayKey()
) {
  const elapsedRaw = diffDays(startDate, referenceKey) + 1;
  const endDate = addDays(startDate, durationDays - 1);
  const completedCount = completedDates.filter(
    (d) => d >= startDate && d <= endDate
  ).length;
  const currentDay = Math.max(0, Math.min(durationDays, elapsedRaw));
  const daysRemaining = Math.max(0, durationDays - currentDay);
  const isUpcoming = elapsedRaw < 1;
  const isCompleted = completedCount >= durationDays || elapsedRaw > durationDays;
  const completionPct = Math.min(100, Math.round((completedCount / durationDays) * 100));
  const streaks = computeStreaks(completedDates, referenceKey);

  return {
    elapsedRaw,
    currentDay,
    daysRemaining,
    endDate,
    completedCount,
    completionPct,
    isUpcoming,
    isCompleted,
    currentStreak: streaks.current,
    bestStreak: streaks.best,
  };
}

export function getCurrentTimeHHMM(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

