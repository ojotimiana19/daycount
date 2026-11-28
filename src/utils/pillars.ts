import { PillarColorKey } from '../types/daycount';

export interface PillarColorTokens {
  label: string;
  hex: string;
  darkHex: string;
  text: string;
  surface: string;
  dot: string;
  ring: string;
}

export const PILLAR_COLORS: Record<PillarColorKey, PillarColorTokens> = {
  cobalt: {
    label: 'Cobalt',
    hex: '#2563EB',
    darkHex: '#3B82F6',
    text: 'text-blue-700 dark:text-blue-400',
    surface: 'bg-blue-50 dark:bg-blue-950/50',
    dot: 'bg-blue-600 dark:bg-blue-400',
    ring: 'stroke-blue-600 dark:stroke-blue-400',
  },
  emerald: {
    label: 'Emerald',
    hex: '#16A34A',
    darkHex: '#22C55E',
    text: 'text-emerald-700 dark:text-emerald-400',
    surface: 'bg-emerald-50 dark:bg-emerald-950/50',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
    ring: 'stroke-emerald-600 dark:stroke-emerald-400',
  },
  amber: {
    label: 'Amber',
    hex: '#D97706',
    darkHex: '#F59E0B',
    text: 'text-amber-700 dark:text-amber-400',
    surface: 'bg-amber-50 dark:bg-amber-950/50',
    dot: 'bg-amber-600 dark:bg-amber-400',
    ring: 'stroke-amber-600 dark:stroke-amber-400',
  },
  violet: {
    label: 'Violet',
    hex: '#7C3AED',
    darkHex: '#A78BFA',
    text: 'text-violet-700 dark:text-violet-400',
    surface: 'bg-violet-50 dark:bg-violet-950/50',
    dot: 'bg-violet-600 dark:bg-violet-400',
    ring: 'stroke-violet-600 dark:stroke-violet-400',
  },
  rose: {
    label: 'Rose',
    hex: '#E11D48',
    darkHex: '#FB7185',
    text: 'text-rose-700 dark:text-rose-400',
    surface: 'bg-rose-50 dark:bg-rose-950/50',
    dot: 'bg-rose-600 dark:bg-rose-400',
    ring: 'stroke-rose-600 dark:stroke-rose-400',
  },
  cyan: {
    label: 'Cyan',
    hex: '#0891B2',
    darkHex: '#22D3EE',
    text: 'text-cyan-700 dark:text-cyan-400',
    surface: 'bg-cyan-50 dark:bg-cyan-950/50',
    dot: 'bg-cyan-600 dark:bg-cyan-400',
    ring: 'stroke-cyan-600 dark:stroke-cyan-400',
  },
};
