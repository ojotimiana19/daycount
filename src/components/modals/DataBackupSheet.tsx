import { Download, Monitor, Moon, RotateCcw, Sun, Trash2, Upload } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { DayCountStore, ThemePreference } from '../../types/daycount';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';

interface DataBackupSheetProps {
  open: boolean;
  onClose: () => void;
  store: DayCountStore;
  theme: ThemePreference;
  onChangeTheme: (theme: ThemePreference) => void;
  onImport: (json: string) => { ok: boolean; error?: string };
  onResetEmpty: () => void;
  onRestoreDemo: () => void;
}

export function DataBackupSheet({
  open,
  onClose,
  store,
  theme,
  onChangeTheme,
  onImport,
  onResetEmpty,
  onRestoreDemo,
}: DataBackupSheetProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daycount-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage({ type: 'ok', text: 'Backup exported as JSON.' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = onImport(text);
    if (res.ok) {
      setStatusMessage({ type: 'ok', text: 'Backup imported successfully.' });
    } else {
      setStatusMessage({ type: 'err', text: res.error ?? 'Import failed.' });
    }
    e.target.value = '';
  };

  return (
    <AdaptiveSheet
      open={open}
      onClose={onClose}
      title="Appearance & Data"
      subtitle="Switch theme mode or export/restore your local DayCount workspace."
    >
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
            Theme Preference
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'light', label: 'Light', Icon: Sun },
                { id: 'dark', label: 'Dark', Icon: Moon },
                { id: 'system', label: 'System', Icon: Monitor },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeTheme(id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white dark:bg-blue-500 dark:border-blue-500'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Portable Backup
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your challenges, habits, Life Pillars, and weekly reviews stay saved locally in this browser. Export a JSON copy anytime.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Workspace Presets
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onRestoreDemo();
                setConfirmClear(false);
                setStatusMessage({ type: 'ok', text: 'Sample challenges and habits restored.' });
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Load Sample Data
            </button>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900/60 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" />
                Start Clean Workspace
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onResetEmpty();
                  setConfirmClear(false);
                  setStatusMessage({ type: 'ok', text: 'Workspace cleared. Ready for your own challenges!' });
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                Confirm Clear All
              </button>
            )}
          </div>
        </div>

        {statusMessage && (
          <p
            className={`text-xs font-medium ${
              statusMessage.type === 'ok'
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
            role="status"
          >
            {statusMessage.text}
          </p>
        )}
      </div>
    </AdaptiveSheet>
  );
}
