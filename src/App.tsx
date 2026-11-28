import {
  Award,
  BarChart3,
  CheckSquare,
  Compass,
  Menu,
  Moon,
  Plus,
  Settings2,
  Sparkles,
  Sun,
  Target,
  CalendarCheck,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ChallengeDetailSheet } from './components/modals/ChallengeDetailSheet';
import { ChallengeFormSheet } from './components/modals/ChallengeFormSheet';
import { DataBackupSheet } from './components/modals/DataBackupSheet';
import { HabitFormSheet } from './components/modals/HabitFormSheet';
import { PillarFormSheet } from './components/modals/PillarFormSheet';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { PWAInstallButton } from './components/pwa/PWAInstallButton';
import { AdaptiveSheet } from './components/ui/AdaptiveSheet';
import { BadgesView } from './components/views/BadgesView';
import { ChallengesView } from './components/views/ChallengesView';
import { HabitsView } from './components/views/HabitsView';
import { PillarsView } from './components/views/PillarsView';
import { ProgressView } from './components/views/ProgressView';
import { TodayView } from './components/views/TodayView';
import { WeeklyReviewView } from './components/views/WeeklyReviewView';
import { useDayCountStore } from './hooks/useDayCountStore';
import { useHabitReminders } from './hooks/useHabitReminders';
import { Challenge, Habit, LifePillar, NavTab } from './types/daycount';

export default function App() {
  const {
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
  } = useDayCountStore();

  const {
    permission: notificationPermission,
    dueReminders,
    requestPermission: requestNotificationPermission,
    dismissReminderForToday,
    sendTestNotification,
  } = useHabitReminders(store.habits);

  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [detailChallengeId, setDetailChallengeId] = useState<string | null>(null);
  const [challengeFormOpen, setChallengeFormOpen] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState<Challenge | null>(null);
  const [habitFormOpen, setHabitFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [pillarFormOpen, setPillarFormOpen] = useState(false);
  const [editingPillar, setEditingPillar] = useState<LifePillar | null>(null);
  const [dataSheetOpen, setDataSheetOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const detailChallenge = useMemo(
    () => store.challenges.find((c) => c.id === detailChallengeId) ?? null,
    [store.challenges, detailChallengeId]
  );

  const detailPillar = useMemo(
    () =>
      detailChallenge
        ? store.pillars.find((p) => p.id === detailChallenge.pillarId)
        : undefined,
    [store.pillars, detailChallenge]
  );

  const isDarkActive =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const toggleQuickTheme = () => {
    setTheme(isDarkActive ? 'light' : 'dark');
  };

  const navItems: { id: NavTab; label: string; Icon: typeof CalendarCheck }[] = [
    { id: 'today', label: 'Today', Icon: CalendarCheck },
    { id: 'challenges', label: 'Challenges', Icon: Target },
    { id: 'habits', label: 'Habits', Icon: CheckSquare },
    { id: 'pillars', label: 'Life Pillars', Icon: Compass },
    { id: 'progress', label: 'Progress', Icon: BarChart3 },
    { id: 'review', label: 'Weekly Review', Icon: Sparkles },
    { id: 'badges', label: 'Badges', Icon: Award },
  ];

  const mobileBottomTabs: { id: NavTab; label: string; Icon: typeof CalendarCheck }[] = [
    { id: 'today', label: 'Today', Icon: CalendarCheck },
    { id: 'challenges', label: 'Challenges', Icon: Target },
    { id: 'progress', label: 'Progress', Icon: BarChart3 },
    { id: 'review', label: 'Review', Icon: Sparkles },
  ];

  const unlockedBadgesCount = useMemo(
    () => badges.filter((b) => b.unlocked).length,
    [badges]
  );

  const handleOpenNewChallenge = () => {
    setEditingChallenge(null);
    setChallengeFormOpen(true);
  };

  const handleOpenNewHabit = () => {
    setEditingHabit(null);
    setHabitFormOpen(true);
  };

  const handleOpenNewPillar = () => {
    setEditingPillar(null);
    setPillarFormOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white dark:bg-[#131C31] border-r border-slate-200 dark:border-slate-800">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            DayCount
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {navItems.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between gap-3 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-600/10 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {id === 'badges' && (
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {unlockedBadgesCount}/{badges.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <PWAInstallButton variant="sidebar" />

          <button
            type="button"
            onClick={handleOpenNewChallenge}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New Challenge
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleQuickTheme}
              aria-label={isDarkActive ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              {isDarkActive ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  Light
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  Dark
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDataSheetOpen(true)}
              className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Settings2 className="w-3.5 h-3.5" />
              Data
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Sticky Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-12 px-4 bg-white/90 dark:bg-[#131C31]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('today')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
        >
          DayCount
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <PWAInstallButton variant="compact" />
          <button
            type="button"
            onClick={toggleQuickTheme}
            aria-label={isDarkActive ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {isDarkActive ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleOpenNewChallenge}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            New
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {activeTab === 'today' && (
            <TodayView
              pillars={store.pillars}
              challenges={store.challenges}
              habits={store.habits}
              weeklyReviews={store.weeklyReviews}
              dueReminders={dueReminders}
              notificationPermission={notificationPermission}
              onRequestNotificationPermission={requestNotificationPermission}
              onDismissReminder={dismissReminderForToday}
              onSendTestNotification={sendTestNotification}
              onSetHabitReminder={setHabitReminder}
              onToggleChallengeDate={toggleChallengeDate}
              onToggleHabitDate={toggleHabitDate}
              onOpenChallengeDetail={(c) => setDetailChallengeId(c.id)}
              onCreateChallenge={handleOpenNewChallenge}
              onCreateHabit={handleOpenNewHabit}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'today' && (
            <div className="mt-6">
              <PWAInstallButton variant="banner" />
            </div>
          )}

          {activeTab === 'challenges' && (
            <ChallengesView
              challenges={store.challenges}
              pillars={store.pillars}
              onToggleChallengeDate={toggleChallengeDate}
              onOpenDetail={(c) => setDetailChallengeId(c.id)}
              onCreateChallenge={handleOpenNewChallenge}
            />
          )}

          {activeTab === 'habits' && (
            <HabitsView
              habits={store.habits}
              pillars={store.pillars}
              onToggleHabitDate={toggleHabitDate}
              onCreateHabit={handleOpenNewHabit}
              onEditHabit={(h) => {
                setEditingHabit(h);
                setHabitFormOpen(true);
              }}
              onDeleteHabit={deleteHabit}
            />
          )}

          {activeTab === 'pillars' && (
            <PillarsView
              pillars={store.pillars}
              challenges={store.challenges}
              habits={store.habits}
              weeklyReviews={store.weeklyReviews}
              onCreatePillar={handleOpenNewPillar}
              onEditPillar={(p) => {
                setEditingPillar(p);
                setPillarFormOpen(true);
              }}
              onDeletePillar={deletePillar}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressView
              pillars={store.pillars}
              challenges={store.challenges}
              habits={store.habits}
              weeklyReviews={store.weeklyReviews}
              badges={badges}
            />
          )}

          {activeTab === 'review' && (
            <WeeklyReviewView
              pillars={store.pillars}
              challenges={store.challenges}
              habits={store.habits}
              weeklyReviews={store.weeklyReviews}
              onSaveReview={saveWeeklyReview}
            />
          )}

          {activeTab === 'badges' && <BadgesView badges={badges} />}
        </div>
      </main>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#131C31]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {mobileBottomTabs.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMoreOpen(true)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'habits' ||
              activeTab === 'pillars' ||
              activeTab === 'badges'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
              More
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" Drawer */}
      <AdaptiveSheet
        open={mobileMoreOpen}
        onClose={() => setMobileMoreOpen(false)}
        title="More in DayCount"
        subtitle="Habits, Life Pillars, Badges, and workspace data."
      >
        <div className="space-y-2">
          {(
            [
              {
                id: 'habits' as const,
                label: 'Habits',
                desc: 'Daily routines and 7-day check-in strips',
                Icon: CheckSquare,
              },
              {
                id: 'pillars' as const,
                label: 'Life Pillars',
                desc: 'Organize life domains and balance scores',
                Icon: Compass,
              },
              {
                id: 'badges' as const,
                label: `Badges (${unlockedBadgesCount}/${badges.length})`,
                desc: 'Milestones unlocked from your consistency',
                Icon: Award,
              },
            ] as const
          ).map(({ id, label, desc, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                setMobileMoreOpen(false);
              }}
              className="w-full min-h-[56px] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {label}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {desc}
                </div>
              </div>
            </button>
          ))}

          <PWAInstallButton
            variant="menu"
            onAction={() => setMobileMoreOpen(false)}
          />

          <button
            type="button"
            onClick={() => {
              setMobileMoreOpen(false);
              setDataSheetOpen(true);
            }}
            className="w-full min-h-[56px] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60"
          >
            <Settings2 className="w-5 h-5 text-slate-600 dark:text-slate-300 shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Appearance &amp; Data Backup
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Theme mode, JSON export/import, and workspace reset
              </div>
            </div>
          </button>
        </div>
      </AdaptiveSheet>

      {/* Modals & Sheets */}
      <ChallengeDetailSheet
        challenge={detailChallenge}
        pillar={detailPillar}
        onClose={() => setDetailChallengeId(null)}
        onToggleDate={toggleChallengeDate}
        onSaveDayNote={setChallengeDayNote}
        onEdit={(c) => {
          setEditingChallenge(c);
          setChallengeFormOpen(true);
        }}
        onDelete={deleteChallenge}
      />

      <ChallengeFormSheet
        open={challengeFormOpen}
        onClose={() => setChallengeFormOpen(false)}
        pillars={store.pillars}
        initialChallenge={editingChallenge}
        onSave={upsertChallenge}
      />

      <HabitFormSheet
        open={habitFormOpen}
        onClose={() => setHabitFormOpen(false)}
        pillars={store.pillars}
        initialHabit={editingHabit}
        onSave={upsertHabit}
      />

      <PillarFormSheet
        open={pillarFormOpen}
        onClose={() => setPillarFormOpen(false)}
        initialPillar={editingPillar}
        onSave={upsertPillar}
      />

      <DataBackupSheet
        open={dataSheetOpen}
        onClose={() => setDataSheetOpen(false)}
        store={store}
        theme={theme}
        onChangeTheme={setTheme}
        onImport={importStore}
        onResetEmpty={resetToEmpty}
        onRestoreDemo={restoreDemoData}
      />

      {/* Badge Unlock Toast */}
      {unlockedToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-4 right-4 lg:left-auto lg:right-6 lg:w-96 z-50 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl p-4 shadow-xl flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium opacity-75">
                Milestone Badge Unlocked
              </div>
              <div className="text-sm font-semibold mt-0.5">
                {unlockedToast.title}
              </div>
              <p className="text-xs opacity-80 mt-0.5">
                {unlockedToast.description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center opacity-70 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
