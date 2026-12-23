import type { ScheduledReminder } from '@/services/notifications.types';
import type { MaintenanceItem, ReminderOffset } from '@/types';
import { REMINDER_OPTIONS } from '@/utils/categories';
import { addDays, combineDateAndTime, type ISODate } from '@/utils/dates';

export const REMINDER_IDENTIFIER_PREFIX = 'remaidly|';

export function reminderIdentifier(
  itemId: string,
  offset: ReminderOffset,
  dueDate: ISODate,
): string {
  return `${REMINDER_IDENTIFIER_PREFIX}${itemId}|${offset}|${dueDate}`;
}

/**
 * Pure schedule builder shared by native and web. Returns every upcoming
 * local trigger for an item (offsets before the due date that are still in
 * the future), earliest first.
 */
export function buildReminderSchedule(
  item: MaintenanceItem,
  now: number = Date.now(),
): ScheduledReminder[] {
  const schedule: ScheduledReminder[] = [];

  for (const offset of item.reminderOffsets) {
    const option = REMINDER_OPTIONS.find((o) => o.id === offset);
    if (!option) continue;

    const fireDate = addDays(item.nextDueAt, -option.daysBefore);
    const triggerDate = combineDateAndTime(fireDate, item.reminderTime);
    if (triggerDate.getTime() <= now) continue;

    schedule.push({
      offset,
      identifier: reminderIdentifier(item.id, offset, item.nextDueAt),
      fireDate,
      triggerDate,
    });
  }

  return schedule.sort((a, b) => a.triggerDate.getTime() - b.triggerDate.getTime());
}
