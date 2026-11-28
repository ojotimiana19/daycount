import { DayCountStore } from '../types/daycount';
import { addDays, getTodayKey, getWeekStartKey } from '../utils/dates';

function buildDates(startKey: string, count: number, skipOffsets: number[] = []): string[] {
  const skip = new Set(skipOffsets);
  const dates: string[] = [];
  for (let i = 0; i < count; i++) {
    if (!skip.has(i)) {
      dates.push(addDays(startKey, i));
    }
  }
  return dates;
}

export function createSeedData(todayKey: string = getTodayKey()): DayCountStore {
  const thisWeekMonday = getWeekStartKey(todayKey);
  const lastWeekMonday = addDays(thisWeekMonday, -7);
  const twoWeeksAgoMonday = addDays(thisWeekMonday, -14);

  const pillars = [
    {
      id: 'pillar-health',
      name: 'Health & Vitality',
      description: 'Sleep, daily movement, hydration, and physical endurance.',
      colorKey: 'emerald' as const,
      iconKey: 'heart' as const,
    },
    {
      id: 'pillar-craft',
      name: 'Deep Work & Craft',
      description: 'Uninterrupted creative output, learning, and career mastery.',
      colorKey: 'cobalt' as const,
      iconKey: 'briefcase' as const,
    },
    {
      id: 'pillar-mind',
      name: 'Mind & Clarity',
      description: 'Reading, journaling, stillness, and intentional screen boundaries.',
      colorKey: 'violet' as const,
      iconKey: 'brain' as const,
    },
    {
      id: 'pillar-social',
      name: 'Relationships',
      description: 'Quality time with family, mentors, and close friends.',
      colorKey: 'rose' as const,
      iconKey: 'users' as const,
    },
    {
      id: 'pillar-finance',
      name: 'Finance & Order',
      description: 'Expense tracking, zero-impulse days, and weekly planning.',
      colorKey: 'amber' as const,
      iconKey: 'wallet' as const,
    },
  ];

  // Challenge 1: Active 30-day challenge on Day 18
  const c1Start = addDays(todayKey, -17);
  const c1Dates = buildDates(c1Start, 17, [4, 11]); // up to yesterday, ready for today's tap!

  // Challenge 2: Active 60-day challenge on Day 29
  const c2Start = addDays(todayKey, -28);
  const c2Dates = buildDates(c2Start, 28, [3, 9, 19]);

  // Challenge 3: Active 90-day challenge on Day 42
  const c3Start = addDays(todayKey, -41);
  const c3Dates = buildDates(c3Start, 41, [6, 14, 22, 31]);

  // Challenge 4: Completed 30-day challenge
  const c4Start = addDays(todayKey, -75);
  const c4Dates = buildDates(c4Start, 30, []);

  const challenges = [
    {
      id: 'chal-30-run',
      title: '30-Day Dawn Run & Mobility',
      pillarId: 'pillar-health',
      durationDays: 30 as const,
      startDate: c1Start,
      dailyRule: 'Run 3 km or complete 20 minutes of mobility before 8:30 AM.',
      completedDates: c1Dates,
      dayNotes: {
        [c1Start]: 'Day 1 felt stiff, focused on easy cadence and hip mobility.',
        [addDays(c1Start, 10)]: 'Energy lifted noticeably after the 10-day mark.',
        [addDays(c1Start, 16)]: 'Best pace yet without pushing heart rate above Zone 2.',
      },
      archived: false,
      createdAt: c1Start,
    },
    {
      id: 'chal-60-deepwork',
      title: '60-Day Deep Focus Block',
      pillarId: 'pillar-craft',
      durationDays: 60 as const,
      startDate: c2Start,
      dailyRule: '90 minutes of phone-free creative work before opening messages.',
      completedDates: c2Dates,
      dayNotes: {
        [c2Start]: 'Turned off notifications and cleared desk the night before.',
        [addDays(c2Start, 14)]: 'Shipped two full architecture drafts ahead of schedule.',
      },
      archived: false,
      createdAt: c2Start,
    },
    {
      id: 'chal-90-sugar',
      title: '90-Day Whole Foods & Zero Added Sugar',
      pillarId: 'pillar-health',
      durationDays: 90 as const,
      startDate: c3Start,
      dailyRule: 'Zero refined sugar or sweetened drinks; cook dinner at home.',
      completedDates: c3Dates,
      dayNotes: {
        [addDays(c3Start, 20)]: 'Cravings disappeared completely around week three.',
      },
      archived: false,
      createdAt: c3Start,
    },
    {
      id: 'chal-30-reading',
      title: '30-Day Evening Reading Sprint',
      pillarId: 'pillar-mind',
      durationDays: 30 as const,
      startDate: c4Start,
      dailyRule: 'Read 25 pages of non-fiction before bed with screens parked outside.',
      completedDates: c4Dates,
      dayNotes: {
        [addDays(c4Start, 29)]: 'Finished two books in 30 days—keeping this as a habit.',
      },
      archived: false,
      createdAt: c4Start,
    },
  ];

  const habitStart = addDays(todayKey, -44);
  const habits = [
    {
      id: 'hab-hydrate',
      title: '2.5L Water Before Dinner',
      pillarId: 'pillar-health',
      targetPerWeek: 7,
      reminderTime: '17:30',
      completedDates: buildDates(habitStart, 44, [2, 8, 15, 24, 33]),
      archived: false,
      createdAt: habitStart,
    },
    {
      id: 'hab-journal',
      title: '10-Min Evening Reflection',
      pillarId: 'pillar-mind',
      targetPerWeek: 6,
      reminderTime: '20:30',
      completedDates: buildDates(habitStart, 44, [1, 5, 11, 18, 22, 29, 36]),
      archived: false,
      createdAt: habitStart,
    },
    {
      id: 'hab-inbox',
      title: 'Clear Daily Priorities & Zero Inbox',
      pillarId: 'pillar-craft',
      targetPerWeek: 5,
      completedDates: buildDates(habitStart, 44, [5, 6, 12, 13, 19, 20, 26, 27, 33, 34, 40, 41]),
      archived: false,
      createdAt: habitStart,
    },
    {
      id: 'hab-connect',
      title: 'Reach Out to One Friend or Family',
      pillarId: 'pillar-social',
      targetPerWeek: 4,
      completedDates: buildDates(habitStart, 44, [1, 3, 5, 7, 10, 12, 15, 17, 21, 24, 28, 30, 35, 38, 42]),
      archived: false,
      createdAt: habitStart,
    },
    {
      id: 'hab-ledger',
      title: 'Log Daily Expenses & No-Spend Check',
      pillarId: 'pillar-finance',
      targetPerWeek: 6,
      completedDates: buildDates(habitStart, 44, [4, 9, 16, 25, 32, 39]),
      archived: false,
      createdAt: habitStart,
    },
  ];

  const weeklyReviews = [
    {
      id: 'rev-1',
      weekStartDate: twoWeeksAgoMonday,
      pillarScores: {
        'pillar-health': 8,
        'pillar-craft': 7,
        'pillar-mind': 7,
        'pillar-social': 6,
        'pillar-finance': 8,
      },
      wins: 'Hit 6 of 7 morning runs and protected 90-minute focus blocks every weekday.',
      lessons: 'Late-night scrolling crept in on Thursday when phone stayed near the bed.',
      nextWeekFocus: 'Plug phone in the hallway before 10:15 PM and schedule Friday dinner with family.',
      completedAt: `${addDays(twoWeeksAgoMonday, 6)}T19:30:00`,
    },
    {
      id: 'rev-2',
      weekStartDate: lastWeekMonday,
      pillarScores: {
        'pillar-health': 9,
        'pillar-craft': 8,
        'pillar-mind': 8,
        'pillar-social': 8,
        'pillar-finance': 7,
      },
      wins: 'Crossed Day 40 on the 90-day nutrition sprint and stayed consistent with evening journaling.',
      lessons: 'Mid-week takeout impulse happened on busy Wednesday—need meal prep backup.',
      nextWeekFocus: 'Batch-prep lunches on Sunday afternoon and cross the Day 20 mark on Dawn Run.',
      completedAt: `${addDays(lastWeekMonday, 6)}T20:10:00`,
    },
  ];

  return {
    version: 1,
    pillars,
    challenges,
    habits,
    weeklyReviews,
  };
}

export function createEmptyData(): DayCountStore {
  return {
    version: 1,
    pillars: [
      {
        id: 'pillar-health',
        name: 'Health & Vitality',
        description: 'Movement, nutrition, sleep, and energy.',
        colorKey: 'emerald',
        iconKey: 'heart',
      },
      {
        id: 'pillar-craft',
        name: 'Deep Work & Craft',
        description: 'Focus blocks, projects, and skill building.',
        colorKey: 'cobalt',
        iconKey: 'briefcase',
      },
      {
        id: 'pillar-mind',
        name: 'Mind & Clarity',
        description: 'Reading, reflection, and mental calm.',
        colorKey: 'violet',
        iconKey: 'brain',
      },
    ],
    challenges: [],
    habits: [],
    weeklyReviews: [],
  };
}
