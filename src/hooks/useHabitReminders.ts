import { useCallback, useEffect, useMemo, useState } from 'react';
import { Habit } from '../types/daycount';
import { getCurrentTimeHHMM, getTodayKey } from '../utils/dates';

export type BrowserNotificationPermission = NotificationPermission | 'unsupported';

const FIRED_STORAGE_KEY = 'daycount_fired_reminders_v1';
const DISMISSED_STORAGE_KEY = 'daycount_dismissed_reminders_v1';

function readStringMap(key: string): Record<string, string> {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return {};
}

function writeStringMap(key: string, value: Record<string, string>) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write errors
  }
}

function getInitialPermission(): BrowserNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

export function useHabitReminders(habits: Habit[]) {
  const [permission, setPermission] = useState<BrowserNotificationPermission>(() =>
    getInitialPermission()
  );
  const [nowHHMM, setNowHHMM] = useState<string>(() => getCurrentTimeHHMM());
  const [todayKey, setTodayKey] = useState<string>(() => getTodayKey());
  const [dismissedMap, setDismissedMap] = useState<Record<string, string>>(() =>
    readStringMap(DISMISSED_STORAGE_KEY)
  );
  const [firedMap, setFiredMap] = useState<Record<string, string>>(() =>
    readStringMap(FIRED_STORAGE_KEY)
  );

  // Tick every 15 seconds so reminders trigger promptly when the minute arrives
  useEffect(() => {
    const updateClock = () => {
      setNowHHMM(getCurrentTimeHHMM());
      setTodayKey(getTodayKey());
    };
    const intervalId = window.setInterval(updateClock, 15_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const requestPermission = useCallback(async (): Promise<BrowserNotificationPermission> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    try {
      const result = await window.Notification.requestPermission();
      setPermission(result);
      return result;
    } catch {
      const current = window.Notification.permission;
      setPermission(current);
      return current;
    }
  }, []);

  const scheduledHabits = useMemo(
    () =>
      habits.filter(
        (h) => !h.archived && Boolean(h.reminderTime) && !h.completedDates.includes(todayKey)
      ),
    [habits, todayKey]
  );

  const dueReminders = useMemo(() => {
    return scheduledHabits.filter((h) => {
      if (!h.reminderTime) return false;
      const reminderToken = `${todayKey}@${h.reminderTime}`;
      if (dismissedMap[h.id] === reminderToken) return false;
      return nowHHMM >= h.reminderTime;
    });
  }, [scheduledHabits, todayKey, nowHHMM, dismissedMap]);

  const upcomingReminders = useMemo(() => {
    return scheduledHabits.filter(
      (h) => Boolean(h.reminderTime) && nowHHMM < (h.reminderTime ?? '')
    );
  }, [scheduledHabits, nowHHMM]);

  // Fire native browser Notification once per habit/day/time when granted
  useEffect(() => {
    if (permission !== 'granted') return;
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    const toFire = dueReminders.filter((h) => {
      const token = `${todayKey}@${h.reminderTime}`;
      return firedMap[h.id] !== token;
    });

    if (toFire.length === 0) return;

    const nextFired = { ...firedMap };
    toFire.forEach((h) => {
      const token = `${todayKey}@${h.reminderTime}`;
      try {
        new window.Notification(`DayCount Reminder: ${h.title}`, {
          body: `Scheduled for ${h.reminderTime}. Tap TodayView to log your check-in.`,
          tag: `daycount-habit-${h.id}`,
        });
      } catch {
        // Some sandboxed iframes restrict Notification constructor; visual alert still shows
      }
      nextFired[h.id] = token;
    });

    setFiredMap(nextFired);
    writeStringMap(FIRED_STORAGE_KEY, nextFired);
  }, [dueReminders, firedMap, permission, todayKey]);

  const dismissReminderForToday = useCallback(
    (habitId: string, reminderTime?: string) => {
      const token = `${todayKey}@${reminderTime ?? ''}`;
      setDismissedMap((prev) => {
        const next = { ...prev, [habitId]: token };
        writeStringMap(DISMISSED_STORAGE_KEY, next);
        return next;
      });
    },
    [todayKey]
  );

  const sendTestNotification = useCallback(() => {
    if (
      permission === 'granted' &&
      typeof window !== 'undefined' &&
      'Notification' in window
    ) {
      try {
        new window.Notification('DayCount Habit Reminders Active', {
          body: 'You will receive browser alerts when a scheduled habit time arrives.',
          tag: 'daycount-test-reminder',
        });
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }, [permission]);

  return {
    permission,
    nowHHMM,
    dueReminders,
    upcomingReminders,
    requestPermission,
    dismissReminderForToday,
    sendTestNotification,
  };
}
