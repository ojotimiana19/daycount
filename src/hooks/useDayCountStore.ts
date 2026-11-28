import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createEmptyData, createSeedData } from '../data/seedData';
import {
  Challenge,
  DayCountStore,
  EvaluatedBadge,
  Habit,
  LifePillar,
  ThemePreference,
  WeeklyReview,
} from '../types/daycount';
import { evaluateBadges } from '../utils/badges';
import { getTodayKey } from '../utils/dates';

const STORAGE_KEY = 'daycount_store_v1';
const THEME_STORAGE_KEY = 'daycount_theme_v1';

function loadInitialStore(): DayCountStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DayCountStore;
      if (
        parsed &&
        Array.isArray(parsed.pillars) &&
        Array.isArray(parsed.challenges) &&
        Array.isArray(parsed.habits) &&
        Array.isArray(parsed.weeklyReviews)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to starter data
  }
  return createSeedData();
}

function loadInitialTheme(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // Ignore storage read error
  }
  return 'light';
}

export function useDayCountStore() {
  const [store, setStore] = useState<DayCountStore>(() => loadInitialStore());
  const [theme, setTheme] = useState<ThemePreference>(() => loadInitialTheme());
  const [unlockedToast, setUnlockedToast] = useState<EvaluatedBadge | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const todayKey = getTodayKey();
  const badges = useMemo(() => evaluateBadges(store, todayKey), [store, todayKey]);

  const previousUnlockedRef = useRef<Set<string>>(
    new Set(badges.filter((b) => b.unlocked).map((b) => b.id))
  );

  // Persist store
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota errors
    }
  }, [store]);

  // Apply & persist theme
  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }

    const applyTheme = () => {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldBeDark = theme === 'dark' || (theme === 'system' && prefersDark);
      document.documentElement.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();

    if (theme === 'system' && typeof window !== 'undefined') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
  }, [theme]);

  // Detect newly unlocked badges
  useEffect(() => {
    const currentUnlocked = badges.filter((b) => b.unlocked);
    const newlyUnlocked = currentUnlocked.find(
      (b) => !previousUnlockedRef.current.has(b.id)
    );
    previousUnlockedRef.current = new Set(currentUnlocked.map((b) => b.id));

    if (newlyUnlocked) {
      setUnlockedToast(newlyUnlocked);
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setUnlockedToast(null);
      }, 4500);
    }
  }, [badges]);

  const dismissToast = useCallback(() => {
    setUnlockedToast(null);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
  }, []);

  const toggleChallengeDate = useCallback((challengeId: string, dateKey: string) => {
    setStore((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) => {
        if (c.id !== challengeId) return c;
        const exists = c.completedDates.includes(dateKey);
        return {
          ...c,
          completedDates: exists
            ? c.completedDates.filter((d) => d !== dateKey)
            : [...c.completedDates, dateKey].sort(),
        };
      }),
    }));
  }, []);

  const setChallengeDayNote = useCallback(
    (challengeId: string, dateKey: string, note: string) => {
      setStore((prev) => ({
        ...prev,
        challenges: prev.challenges.map((c) => {
          if (c.id !== challengeId) return c;
          const nextNotes = { ...c.dayNotes };
          if (note.trim() === '') {
            delete nextNotes[dateKey];
          } else {
            nextNotes[dateKey] = note;
          }
          return { ...c, dayNotes: nextNotes };
        }),
      }));
    },
    []
  );

  const upsertChallenge = useCallback(
    (input: Omit<Challenge, 'id' | 'completedDates' | 'dayNotes' | 'createdAt' | 'archived'> & { id?: string }) => {
      setStore((prev) => {
        if (input.id) {
          return {
            ...prev,
            challenges: prev.challenges.map((c) =>
              c.id === input.id
                ? {
                    ...c,
                    title: input.title,
                    pillarId: input.pillarId,
                    durationDays: input.durationDays,
                    startDate: input.startDate,
                    dailyRule: input.dailyRule,
                  }
                : c
            ),
          };
        }
        const next: Challenge = {
          id: `chal-${Date.now()}`,
          title: input.title,
          pillarId: input.pillarId,
          durationDays: input.durationDays,
          startDate: input.startDate,
          dailyRule: input.dailyRule,
          completedDates: [],
          dayNotes: {},
          archived: false,
          createdAt: getTodayKey(),
        };
        return {
          ...prev,
          challenges: [next, ...prev.challenges],
        };
      });
    },
    []
  );

  const deleteChallenge = useCallback((challengeId: string) => {
    setStore((prev) => ({
      ...prev,
      challenges: prev.challenges.filter((c) => c.id !== challengeId),
    }));
  }, []);

  const toggleHabitDate = useCallback((habitId: string, dateKey: string) => {
    setStore((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateKey);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateKey)
            : [...h.completedDates, dateKey].sort(),
        };
      }),
    }));
  }, []);

  const upsertHabit = useCallback(
    (input: Omit<Habit, 'id' | 'completedDates' | 'createdAt' | 'archived'> & { id?: string }) => {
      setStore((prev) => {
        if (input.id) {
          return {
            ...prev,
            habits: prev.habits.map((h) =>
              h.id === input.id
                ? {
                    ...h,
                    title: input.title,
                    pillarId: input.pillarId,
                    targetPerWeek: input.targetPerWeek,
                    reminderTime: input.reminderTime || undefined,
                  }
                : h
            ),
          };
        }
        const next: Habit = {
          id: `hab-${Date.now()}`,
          title: input.title,
          pillarId: input.pillarId,
          targetPerWeek: input.targetPerWeek,
          reminderTime: input.reminderTime || undefined,
          completedDates: [],
          archived: false,
          createdAt: getTodayKey(),
        };
        return {
          ...prev,
          habits: [next, ...prev.habits],
        };
      });
    },
    []
  );

  const setHabitReminder = useCallback((habitId: string, reminderTime?: string) => {
    setStore((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === habitId
          ? { ...h, reminderTime: reminderTime ? reminderTime : undefined }
          : h
      ),
    }));
  }, []);

  const deleteHabit = useCallback((habitId: string) => {
    setStore((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
  }, []);

  const upsertPillar = useCallback((input: Omit<LifePillar, 'id'> & { id?: string }) => {
    setStore((prev) => {
      if (input.id) {
        return {
          ...prev,
          pillars: prev.pillars.map((p) =>
            p.id === input.id ? { ...p, ...input, id: p.id } : p
          ),
        };
      }
      const next: LifePillar = {
        id: `pillar-${Date.now()}`,
        name: input.name,
        description: input.description,
        colorKey: input.colorKey,
        iconKey: input.iconKey,
      };
      return {
        ...prev,
        pillars: [...prev.pillars, next],
      };
    });
  }, []);

  const deletePillar = useCallback((pillarId: string) => {
    setStore((prev) => {
      if (prev.pillars.length <= 1) return prev;
      const remaining = prev.pillars.filter((p) => p.id !== pillarId);
      const fallbackId = remaining[0].id;
      return {
        ...prev,
        pillars: remaining,
        challenges: prev.challenges.map((c) =>
          c.pillarId === pillarId ? { ...c, pillarId: fallbackId } : c
        ),
        habits: prev.habits.map((h) =>
          h.pillarId === pillarId ? { ...h, pillarId: fallbackId } : h
        ),
      };
    });
  }, []);

  const saveWeeklyReview = useCallback(
    (input: Omit<WeeklyReview, 'id' | 'completedAt'>) => {
      setStore((prev) => {
        const existing = prev.weeklyReviews.find(
          (r) => r.weekStartDate === input.weekStartDate
        );
        if (existing) {
          return {
            ...prev,
            weeklyReviews: prev.weeklyReviews.map((r) =>
              r.weekStartDate === input.weekStartDate
                ? {
                    ...r,
                    pillarScores: input.pillarScores,
                    wins: input.wins,
                    lessons: input.lessons,
                    nextWeekFocus: input.nextWeekFocus,
                    completedAt: new Date().toISOString(),
                  }
                : r
            ),
          };
        }
        const next: WeeklyReview = {
          id: `rev-${Date.now()}`,
          weekStartDate: input.weekStartDate,
          pillarScores: input.pillarScores,
          wins: input.wins,
          lessons: input.lessons,
          nextWeekFocus: input.nextWeekFocus,
          completedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          weeklyReviews: [next, ...prev.weeklyReviews].sort((a, b) =>
            b.weekStartDate.localeCompare(a.weekStartDate)
          ),
        };
      });
    },
    []
  );

  const importStore = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as DayCountStore;
      if (
        !parsed ||
        !Array.isArray(parsed.pillars) ||
        !Array.isArray(parsed.challenges) ||
        !Array.isArray(parsed.habits) ||
        !Array.isArray(parsed.weeklyReviews)
      ) {
        return { ok: false, error: 'Invalid DayCount backup file structure.' };
      }
      previousUnlockedRef.current = new Set(
        evaluateBadges(parsed, getTodayKey())
          .filter((b) => b.unlocked)
          .map((b) => b.id)
      );
      setStore(parsed);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file.' };
    }
  }, []);

  const resetToEmpty = useCallback(() => {
    const empty = createEmptyData();
    previousUnlockedRef.current = new Set();
    setStore(empty);
  }, []);

  const restoreDemoData = useCallback(() => {
    const demo = createSeedData();
    previousUnlockedRef.current = new Set(
      evaluateBadges(demo, getTodayKey())
        .filter((b) => b.unlocked)
        .map((b) => b.id)
    );
    setStore(demo);
  }, []);

  return {
    store,
    theme,
    setTheme,
    badges,
    unlockedToast,
    dismissToast,
    toggleChallengeDate,
    setChallengeDayNote,
    upsertChallenge,
    deleteChallenge,
    toggleHabitDate,
    upsertHabit,
    setHabitReminder,
    deleteHabit,
    upsertPillar,
    deletePillar,
    saveWeeklyReview,
    importStore,
    resetToEmpty,
    restoreDemoData,
  };
}
