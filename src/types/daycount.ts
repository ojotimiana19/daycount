export type ThemePreference = 'light' | 'dark' | 'system';

export type NavTab =
  | 'today'
  | 'challenges'
  | 'habits'
  | 'progress'
  | 'review'
  | 'badges'
  | 'pillars';

export type PillarColorKey =
  | 'cobalt'
  | 'emerald'
  | 'amber'
  | 'violet'
  | 'rose'
  | 'cyan';

export type PillarIconKey =
  | 'heart'
  | 'briefcase'
  | 'brain'
  | 'users'
  | 'wallet'
  | 'compass';

export interface LifePillar {
  id: string;
  name: string;
  description: string;
  colorKey: PillarColorKey;
  iconKey: PillarIconKey;
}

export type ChallengeDuration = 30 | 60 | 90;

export interface Challenge {
  id: string;
  title: string;
  pillarId: string;
  durationDays: ChallengeDuration;
  startDate: string; // YYYY-MM-DD
  dailyRule: string;
  completedDates: string[]; // YYYY-MM-DD[]
  dayNotes: Record<string, string>;
  archived: boolean;
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  pillarId: string;
  targetPerWeek: number; // 1..7
  reminderTime?: string; // HH:MM (24-hour local time)
  completedDates: string[]; // YYYY-MM-DD[]
  archived: boolean;
  createdAt: string;
}

export interface WeeklyReview {
  id: string;
  weekStartDate: string; // Monday YYYY-MM-DD
  pillarScores: Record<string, number>; // 1..10 per pillarId
  wins: string;
  lessons: string;
  nextWeekFocus: string;
  completedAt: string; // ISO string
}

export type BadgeCategory = 'streaks' | 'challenges' | 'habits' | 'reflection';

export interface EvaluatedBadge {
  id: string;
  category: BadgeCategory;
  title: string;
  description: string;
  requirementLabel: string;
  currentValue: number;
  targetValue: number;
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface DayCountStore {
  version: 1;
  pillars: LifePillar[];
  challenges: Challenge[];
  habits: Habit[];
  weeklyReviews: WeeklyReview[];
}
