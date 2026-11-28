import { DayCountStore, EvaluatedBadge } from '../types/daycount';
import { computeStreaks, getChallengeProgress, getTodayKey } from './dates';

export function evaluateBadges(
  store: DayCountStore,
  referenceKey: string = getTodayKey()
): EvaluatedBadge[] {
  const allChallengeLogs = store.challenges.flatMap((c) => c.completedDates);
  const allHabitLogs = store.habits.flatMap((h) => h.completedDates);
  const totalCheckIns = allChallengeLogs.length + allHabitLogs.length;

  const allDatesSorted = [...allChallengeLogs, ...allHabitLogs].sort();
  const firstCheckInDate = allDatesSorted[0] ?? null;

  const streakMetrics = [
    ...store.challenges.map((c) => computeStreaks(c.completedDates, referenceKey)),
    ...store.habits.map((h) => computeStreaks(h.completedDates, referenceKey)),
  ];
  const bestStreakAnywhere = streakMetrics.reduce(
    (max, item) => Math.max(max, item.best),
    0
  );

  const challengeProgresses = store.challenges.map((c) => ({
    challenge: c,
    progress: getChallengeProgress(c.startDate, c.durationDays, c.completedDates, referenceKey),
  }));

  const maxChallengeCheckIns = challengeProgresses.reduce(
    (max, item) => Math.max(max, item.progress.completedCount),
    0
  );

  const completed30Plus = challengeProgresses.some(
    (item) =>
      item.challenge.durationDays >= 30 &&
      item.progress.completedCount >= 30
  );
  const completed60Plus = challengeProgresses.some(
    (item) =>
      item.challenge.durationDays >= 60 &&
      item.progress.completedCount >= 60
  );
  const completed90 = challengeProgresses.some(
    (item) =>
      item.challenge.durationDays >= 90 &&
      item.progress.completedCount >= 90
  );

  const activeChallengesCount = challengeProgresses.filter(
    (item) => !item.challenge.archived && !item.progress.isCompleted && !item.progress.isUpcoming
  ).length;

  const activePillarIds = new Set<string>();
  store.challenges.forEach((c) => {
    if (c.completedDates.length > 0) activePillarIds.add(c.pillarId);
  });
  store.habits.forEach((h) => {
    if (h.completedDates.length > 0) activePillarIds.add(h.pillarId);
  });
  const totalPillars = Math.max(1, store.pillars.length);
  const coveredPillars = store.pillars.filter((p) => activePillarIds.has(p.id)).length;

  const reviewsCount = store.weeklyReviews.length;
  const sortedReviews = [...store.weeklyReviews].sort((a, b) =>
    a.completedAt.localeCompare(b.completedAt)
  );

  return [
    {
      id: 'first_step',
      category: 'habits',
      title: 'First Step',
      description: 'Log your very first challenge day or daily habit check-in.',
      requirementLabel: '1 check-in',
      currentValue: Math.min(1, totalCheckIns),
      targetValue: 1,
      unlocked: totalCheckIns >= 1,
      unlockedAt: firstCheckInDate,
    },
    {
      id: 'streak_7',
      category: 'streaks',
      title: '7-Day Spark',
      description: 'Sustain a 7-day unbroken streak on any challenge or habit.',
      requirementLabel: '7-day streak',
      currentValue: Math.min(7, bestStreakAnywhere),
      targetValue: 7,
      unlocked: bestStreakAnywhere >= 7,
      unlockedAt: bestStreakAnywhere >= 7 ? referenceKey : null,
    },
    {
      id: 'streak_21',
      category: 'streaks',
      title: '21-Day Habit Loop',
      description: 'Reach 21 consecutive days of showing up without breaking the chain.',
      requirementLabel: '21-day streak',
      currentValue: Math.min(21, bestStreakAnywhere),
      targetValue: 21,
      unlocked: bestStreakAnywhere >= 21,
      unlockedAt: bestStreakAnywhere >= 21 ? referenceKey : null,
    },
    {
      id: 'streak_45',
      category: 'streaks',
      title: 'Iron Consistency',
      description: 'Hold a 45-day streak on any single challenge or daily habit.',
      requirementLabel: '45-day streak',
      currentValue: Math.min(45, bestStreakAnywhere),
      targetValue: 45,
      unlocked: bestStreakAnywhere >= 45,
      unlockedAt: bestStreakAnywhere >= 45 ? referenceKey : null,
    },
    {
      id: 'challenge_30',
      category: 'challenges',
      title: '30-Day Finisher',
      description: 'Log 30 completed days inside a 30, 60, or 90-day challenge.',
      requirementLabel: '30 challenge days',
      currentValue: Math.min(30, maxChallengeCheckIns),
      targetValue: 30,
      unlocked: completed30Plus,
      unlockedAt: completed30Plus ? referenceKey : null,
    },
    {
      id: 'challenge_60',
      category: 'challenges',
      title: '60-Day Builder',
      description: 'Reach 60 completed days in a 60 or 90-day challenge.',
      requirementLabel: '60 challenge days',
      currentValue: Math.min(60, maxChallengeCheckIns),
      targetValue: 60,
      unlocked: completed60Plus,
      unlockedAt: completed60Plus ? referenceKey : null,
    },
    {
      id: 'challenge_90',
      category: 'challenges',
      title: '90-Day Legend',
      description: 'Complete a full 90-day personal transformation sprint.',
      requirementLabel: '90 challenge days',
      currentValue: Math.min(90, maxChallengeCheckIns),
      targetValue: 90,
      unlocked: completed90,
      unlockedAt: completed90 ? referenceKey : null,
    },
    {
      id: 'multi_track',
      category: 'challenges',
      title: 'Multi-Track Focus',
      description: 'Run 3 active 30/60/90-day challenges simultaneously.',
      requirementLabel: '3 active challenges',
      currentValue: Math.min(3, activeChallengesCount),
      targetValue: 3,
      unlocked: activeChallengesCount >= 3,
      unlockedAt: activeChallengesCount >= 3 ? referenceKey : null,
    },
    {
      id: 'century_club',
      category: 'habits',
      title: 'Century Club',
      description: 'Accumulate 100 total daily check-ins across habits and challenges.',
      requirementLabel: '100 check-ins',
      currentValue: Math.min(100, totalCheckIns),
      targetValue: 100,
      unlocked: totalCheckIns >= 100,
      unlockedAt: totalCheckIns >= 100 ? (allDatesSorted[99] ?? referenceKey) : null,
    },
    {
      id: 'five_hundred',
      category: 'habits',
      title: 'Five Hundred',
      description: 'Accumulate 500 lifetime check-ins across DayCount.',
      requirementLabel: '500 check-ins',
      currentValue: Math.min(500, totalCheckIns),
      targetValue: 500,
      unlocked: totalCheckIns >= 500,
      unlockedAt: totalCheckIns >= 500 ? (allDatesSorted[499] ?? referenceKey) : null,
    },
    {
      id: 'pillar_explorer',
      category: 'reflection',
      title: 'Pillar Balanced',
      description: 'Log completed actions across every defined Life Pillar.',
      requirementLabel: `${totalPillars} Life Pillars`,
      currentValue: coveredPillars,
      targetValue: totalPillars,
      unlocked: coveredPillars >= totalPillars && store.pillars.length > 0,
      unlockedAt: coveredPillars >= totalPillars ? referenceKey : null,
    },
    {
      id: 'weekly_reviewer',
      category: 'reflection',
      title: 'Weekly Reflector',
      description: 'Complete your first Guided Weekly Review and score your Life Pillars.',
      requirementLabel: '1 weekly review',
      currentValue: Math.min(1, reviewsCount),
      targetValue: 1,
      unlocked: reviewsCount >= 1,
      unlockedAt: sortedReviews[0]?.completedAt.slice(0, 10) ?? null,
    },
  ];
}
