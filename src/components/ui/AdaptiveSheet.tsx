import { X } from 'lucide-react';
import React, { useEffect } from 'react';

interface AdaptiveSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function AdaptiveSheet({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'md:max-w-lg',
  children,
}: AdaptiveSheetProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/50 backdrop-blur-xs md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adaptive-sheet-title"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col bg-white dark:bg-[#131C31] text-slate-900 dark:text-slate-100 rounded-t-3xl md:rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden transition-transform duration-150`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="flex items-start justify-between gap-4 px-5 py-4 md:px-6 md:py-5 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="min-w-0">
            <h2
              id="adaptive-sheet-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="min-h-[44px] min-w-[44px] -mr-2 -my-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-5 md:px-6 pb-safe">
          {children}
        </div>
      </div>
    </div>
  );
}
