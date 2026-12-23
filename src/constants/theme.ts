import type { UrgencyStatus } from '@/types';

export const COLORS = {
  darkBackground: '#0F1115',
  darkCard: '#181B22',
  darkBorder: '#262A34',
  lightBackground: '#F8F9FA',
  lightCard: '#FFFFFF',
  lightBorder: '#E9EDF2',
  ink: '#151922',
  darkInk: '#F5F7FA',
  muted: '#8A93A5',
  emerald: '#10B981',
  amber: '#F59E0B',
  coral: '#EF4444',
  indigo: '#6366F1',
  sky: '#0EA5E9',
} as const;

export const STATUS_THEME: Record<
  UrgencyStatus,
  { label: string; color: string; tintLight: string; tintDark: string }
> = {
  overdue: {
    label: 'Overdue',
    color: COLORS.coral,
    tintLight: '#FEECEC',
    tintDark: '#352023',
  },
  due_soon: {
    label: 'Due Soon',
    color: COLORS.amber,
    tintLight: '#FEF3DC',
    tintDark: '#332A1D',
  },
  on_track: {
    label: 'On Track',
    color: COLORS.emerald,
    tintLight: '#E6F8F1',
    tintDark: '#1B302A',
  },
};

export const SHADOW = {
  card: {
    shadowColor: '#0F1115',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 3,
  },
  cardDark: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 4,
  },
  fab: {
    shadowColor: COLORS.emerald,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;
