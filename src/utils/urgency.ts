import { STATUS_THEME } from '@/constants/theme';
import type { MaintenanceItem, UrgencyStatus } from '@/types';
import { diffDays, intervalInDays, todayISO } from '@/utils/dates';

export const DUE_SOON_DAYS = 7;

export interface UrgencyInfo {
  status: UrgencyStatus;
  daysRemaining: number;
  /** Elapsed fraction 0..1 of the current cycle */
  progress: number;
  /** Remaining fraction 0..1 for countdown rings */
  remainingFraction: number;
  label: string;
  color: string;
  tintLight: string;
  tintDark: string;
}

export function getUrgency(
  item: Pick<
    MaintenanceItem,
    'lastServicedAt' | 'nextDueAt' | 'intervalValue' | 'intervalUnit'
  >,
  today: string = todayISO(),
): UrgencyInfo {
  const daysRemaining = diffDays(today, item.nextDueAt);
  const status: UrgencyStatus =
    daysRemaining < 0
      ? 'overdue'
      : daysRemaining <= DUE_SOON_DAYS
        ? 'due_soon'
        : 'on_track';

  const totalDays = intervalInDays(item.intervalValue, item.intervalUnit);
  const elapsedDays = diffDays(item.lastServicedAt, today);
  const progress = Math.min(1, Math.max(0, elapsedDays / totalDays));

  const theme = STATUS_THEME[status];
  return {
    status,
    daysRemaining,
    progress,
    remainingFraction: status === 'overdue' ? 0 : 1 - progress,
    label: theme.label,
    color: theme.color,
    tintLight: theme.tintLight,
    tintDark: theme.tintDark,
  };
}

const STATUS_RANK: Record<UrgencyStatus, number> = {
  overdue: 0,
  due_soon: 1,
  on_track: 2,
};

/** Overdue -> Due Soon -> Upcoming, then soonest due date first. */
export function sortItemsByUrgency<T extends MaintenanceItem>(
  items: T[],
  today: string = todayISO(),
): T[] {
  return [...items].sort((a, b) => {
    const ua = getUrgency(a, today);
    const ub = getUrgency(b, today);
    if (ua.status !== ub.status) {
      return STATUS_RANK[ua.status] - STATUS_RANK[ub.status];
    }
    return a.nextDueAt.localeCompare(b.nextDueAt) || a.name.localeCompare(b.name);
  });
}

export function countDueThisWeek(
  items: MaintenanceItem[],
  today: string = todayISO(),
): number {
  return items.filter((item) => {
    const days = diffDays(today, item.nextDueAt);
    return days <= DUE_SOON_DAYS;
  }).length;
}
