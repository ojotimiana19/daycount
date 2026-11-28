import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-18 lg:bottom-6 left-4 lg:left-72 z-40 px-3.5 py-2 rounded-xl bg-amber-600 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-medium shadow-lg inline-flex items-center gap-2"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Offline Mode · Cached data active</span>
    </div>
  );
}
