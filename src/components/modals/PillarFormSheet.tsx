import React, { useEffect, useState } from 'react';
import { LifePillar, PillarColorKey, PillarIconKey } from '../../types/daycount';
import { PILLAR_COLORS } from '../../utils/pillars';
import { AdaptiveSheet } from '../ui/AdaptiveSheet';
import { PillarIcon } from '../ui/PillarIcon';

interface PillarFormSheetProps {
  open: boolean;
  onClose: () => void;
  initialPillar?: LifePillar | null;
  onSave: (data: {
    id?: string;
    name: string;
    description: string;
    colorKey: PillarColorKey;
    iconKey: PillarIconKey;
  }) => void;
}

const COLOR_KEYS: PillarColorKey[] = [
  'emerald',
  'cobalt',
  'violet',
  'rose',
  'amber',
  'cyan',
];

const ICON_KEYS: PillarIconKey[] = [
  'heart',
  'briefcase',
  'brain',
  'users',
  'wallet',
  'compass',
];

export function PillarFormSheet({
  open,
  onClose,
  initialPillar,
  onSave,
}: PillarFormSheetProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [colorKey, setColorKey] = useState<PillarColorKey>('cobalt');
  const [iconKey, setIconKey] = useState<PillarIconKey>('compass');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialPillar) {
      setName(initialPillar.name);
      setDescription(initialPillar.description);
      setColorKey(initialPillar.colorKey);
      setIconKey(initialPillar.iconKey);
    } else {
      setName('');
      setDescription('');
      setColorKey('cobalt');
      setIconKey('compass');
    }
    setError('');
  }, [open, initialPillar]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a Life Pillar name.');
      return;
    }
    onSave({
      id: initialPillar?.id,
      name: name.trim(),
      description: description.trim() || 'Core personal priority area.',
      colorKey,
      iconKey,
    });
    onClose();
  };

  return (
    <AdaptiveSheet
      open={open}
      onClose={onClose}
      title={initialPillar ? 'Edit Life Pillar' : 'New Life Pillar'}
      subtitle="Organize challenges, habits, and weekly pulse scores."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="pillar-name"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Pillar Name
          </label>
          <input
            id="pillar-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Creative Output"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>

        <div>
          <label
            htmlFor="pillar-desc"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Focus Description
          </label>
          <input
            id="pillar-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What thrives when this pillar is strong?"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Color Accent
          </span>
          <div className="grid grid-cols-6 gap-2">
            {COLOR_KEYS.map((key) => {
              const token = PILLAR_COLORS[key];
              const selected = colorKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColorKey(key)}
                  aria-label={`Select ${token.label} color`}
                  className={`min-h-[44px] rounded-xl border flex items-center justify-center transition-colors ${
                    selected
                      ? 'border-slate-900 dark:border-white bg-slate-100 dark:bg-slate-800'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full ${token.dot}`} />
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Icon
          </span>
          <div className="grid grid-cols-6 gap-2">
            {ICON_KEYS.map((key) => {
              const selected = iconKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setIconKey(key)}
                  aria-label={`Select ${key} icon`}
                  className={`min-h-[44px] rounded-xl border flex items-center justify-center transition-colors ${
                    selected
                      ? 'bg-blue-600 border-blue-600 text-white dark:bg-blue-500 dark:border-blue-500'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <PillarIcon iconKey={key} className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white text-sm font-medium whitespace-nowrap"
          >
            {initialPillar ? 'Save Pillar' : 'Create Pillar'}
          </button>
        </div>
      </form>
    </AdaptiveSheet>
  );
}
