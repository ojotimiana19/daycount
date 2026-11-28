import { Download, MoreVertical, Share } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'menu' | 'compact' | 'banner';
  onAction?: () => void;
}

export function PWAInstallButton({
  variant = 'sidebar',
  onAction,
}: PWAInstallButtonProps) {
  const {
    isInstallable,
    isIOS,
    isIOSSafari,
    isAndroid,
    isInAppBrowser,
    canShowInstall,
    install,
  } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (!canShowInstall) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        onAction?.();
        return;
      }
      if (isAndroid || isIOS) {
        setShowGuide(true);
      } else {
        onAction?.();
      }
      return;
    }

    if (isIOS || isAndroid) {
      setShowGuide(true);
    }
  };

  const closeGuide = () => {
    setShowGuide(false);
    onAction?.();
  };

  const buttonNode = (() => {
    if (variant === 'compact') {
      return (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Install DayCount app"
          className="min-h-[36px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          Install
        </button>
      );
    }

    if (variant === 'menu') {
      return (
        <button
          type="button"
          onClick={handleClick}
          className="w-full min-h-[56px] px-4 py-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 flex items-center gap-3.5 text-left hover:bg-blue-100/60 dark:hover:bg-blue-950/50 transition-colors"
        >
          <Download className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isIOS
                ? 'Install on iPhone / iPad'
                : isAndroid && !isInstallable
                  ? 'Install on Android'
                  : 'Install DayCount App'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isIOS
                ? 'Add DayCount to your Home Screen'
                : 'Launch standalone with full offline support'}
            </div>
          </div>
        </button>
      );
    }

    if (variant === 'banner') {
      return (
        <div className="bg-white dark:bg-[#131C31] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600/10 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Install DayCount on your device
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isIOS
                  ? 'Add DayCount to your iPhone or iPad Home Screen for full-screen offline check-ins.'
                  : 'Open DayCount in a standalone app window with offline check-ins.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClick}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {isInstallable ? 'Install App' : 'How to Install'}
          </button>
        </div>
      );
    }

    // Default 'sidebar'
    return (
      <button
        type="button"
        onClick={handleClick}
        className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-950/50 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5" />
        {isIOS ? 'Install on iOS' : 'Install App'}
      </button>
    );
  })();

  return (
    <>
      {buttonNode}

      <AdaptiveSheet
        open={showGuide}
        onClose={closeGuide}
        title={isIOS ? 'Install DayCount on iOS' : 'Install DayCount on Android'}
        subtitle={
          isIOS
            ? 'Add DayCount to your iPhone or iPad Home Screen.'
            : 'Install DayCount to your Android home screen and app drawer.'
        }
      >
        <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
          {isInAppBrowser && (
            <div className="p-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-200">
              {isIOS
                ? 'In-app browsers cannot install web apps. Open this page in Safari first, then follow the steps below.'
                : 'In-app browsers may hide the install option. Tap the menu and choose Open in Chrome first.'}
            </div>
          )}

          {isIOS ? (
            <ol className="space-y-3 list-decimal list-inside">
              <li>
                Tap the{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1">
                  <Share className="w-3.5 h-3.5 inline" /> Share
                </span>{' '}
                {isIOSSafari
                  ? 'button in Safari’s toolbar (bottom on iPhone, top-right on iPad).'
                  : 'button in your browser’s address bar (or open this link in Safari).'}
              </li>
              <li>
                Scroll down the share sheet and tap{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Add to Home Screen
                </span>
                .
              </li>
              <li>
                Tap{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Add
                </span>{' '}
                in the top-right corner to launch DayCount from your Home Screen.
              </li>
            </ol>
          ) : (
            <ol className="space-y-3 list-decimal list-inside">
              <li>
                Tap the browser menu{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-0.5">
                  <MoreVertical className="w-3.5 h-3.5 inline" />
                </span>{' '}
                in the top-right corner of Chrome, Edge, or Samsung Internet.
              </li>
              <li>
                Tap{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Install app
                </span>{' '}
                (or{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Add to Home screen
                </span>
                ).
              </li>
              <li>
                Confirm{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Install
                </span>{' '}
                to add DayCount to your Android app drawer and Home screen.
              </li>
            </ol>
          )}

          <button
            type="button"
            onClick={closeGuide}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium"
          >
            Got It
          </button>
        </div>
      </AdaptiveSheet>
    </>
  );
}
