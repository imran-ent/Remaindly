import type { CreateItemInput, MaintenanceItem } from '@/types';
import { addDays, addInterval, todayISO, type ISODate } from '@/utils/dates';

export type SnoozeDays = 1 | 3 | 7;

/** First due date for a brand-new item, based on its purchase / last-service date. */
export function computeInitialNextDueAt(
  input: Pick<CreateItemInput, 'lastServicedAt' | 'intervalValue' | 'intervalUnit'>,
): ISODate {
  return addInterval(input.lastServicedAt, input.intervalValue, input.intervalUnit);
}

/**
 * Smart auto-rollover: the next service cycle begins on the actual completion
 * date, so a service done early or late never drifts away from reality.
 */
export function computeNextDueAfterCompletion(
  item: Pick<MaintenanceItem, 'intervalValue' | 'intervalUnit'>,
  completedAt: ISODate = todayISO(),
): ISODate {
  return addInterval(completedAt, item.intervalValue, item.intervalUnit);
}

/**
 * Snoozing pushes the due date from the later of today or the current due date.
 * An overdue item is snoozed from today; an upcoming item is shifted by N days.
 */
export function computeSnoozedDueAt(
  item: Pick<MaintenanceItem, 'nextDueAt'>,
  snoozeDays: SnoozeDays,
  today: ISODate = todayISO(),
): ISODate {
  const base = item.nextDueAt > today ? item.nextDueAt : today;
  return addDays(base, snoozeDays);
}
