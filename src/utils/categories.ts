import type { CategoryId, ReminderOffset } from '@/types';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  icon: string;
  color: string;
  tintLight: string;
  tintDark: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'vehicles',
    label: 'Vehicles',
    shortLabel: 'Vehicle',
    icon: 'car-sport-outline',
    color: '#0EA5E9',
    tintLight: '#E3F4FD',
    tintDark: '#172D3B',
  },
  {
    id: 'home_batteries',
    label: 'Home & Batteries',
    shortLabel: 'Home & Battery',
    icon: 'battery-charging-outline',
    color: '#8B5CF6',
    tintLight: '#F0EAFE',
    tintDark: '#28223D',
  },
  {
    id: 'bills',
    label: 'Bills',
    shortLabel: 'Bill',
    icon: 'receipt-outline',
    color: '#F59E0B',
    tintLight: '#FEF3DC',
    tintDark: '#332A1D',
  },
  {
    id: 'appliances',
    label: 'Appliances',
    shortLabel: 'Appliance',
    icon: 'tv-outline',
    color: '#10B981',
    tintLight: '#E6F8F1',
    tintDark: '#1B302A',
  },
  {
    id: 'custom',
    label: 'Custom',
    shortLabel: 'Custom',
    icon: 'sparkles-outline',
    color: '#6366F1',
    tintLight: '#ECEBFE',
    tintDark: '#232442',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> =
  CATEGORIES.reduce(
    (acc, category) => {
      acc[category.id] = category;
      return acc;
    },
    {} as Record<CategoryId, CategoryMeta>,
  );

export const CATEGORY_FILTERS: Array<{ id: CategoryId | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  ...CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
];

export const REMINDER_OPTIONS: Array<{
  id: ReminderOffset;
  label: string;
  shortLabel: string;
  daysBefore: number;
}> = [
  { id: '1_week_before', label: '1 week before', shortLabel: '1 wk before', daysBefore: 7 },
  { id: '3_days_before', label: '3 days before', shortLabel: '3 days before', daysBefore: 3 },
  { id: 'on_day', label: 'On the day', shortLabel: 'On the day', daysBefore: 0 },
];

export const DEFAULT_REMINDER_OFFSETS: ReminderOffset[] = [
  'on_day',
  '3_days_before',
  '1_week_before',
];
