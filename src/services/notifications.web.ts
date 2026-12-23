import type { ScheduledReminder } from '@/services/notifications.types';
import type { MaintenanceItem } from '@/types';

/**
 * Web implementation of the notification service (Metro resolves this file on
 * `Platform.OS === 'web'`). Local device notifications are native-only, so
 * every scheduling call is a safe no-op. The pure schedule builder and the
 * reminder deep-link hook remain available so the UI renders consistently.
 */

export type { ScheduledReminder } from '@/services/notifications.types';
export { buildReminderSchedule } from '@/services/reminderSchedule';

/** Notifications are not scheduled on web — resolves `false` without prompting. */
export async function ensureNotificationPermissions(): Promise<boolean> {
  return false;
}

export async function cancelItemNotifications(
  _itemId: string,
): Promise<void> {
  // No-op: nothing is scheduled in the browser.
}

export async function scheduleItemNotifications(
  _item: MaintenanceItem,
  _options: { cancelExisting?: boolean } = {},
): Promise<ScheduledReminder[]> {
  // No-op: reminders are scheduled on the iOS and Android apps only.
  return [];
}

export async function rescheduleAllNotifications(
  _items: MaintenanceItem[],
): Promise<number> {
  // No-op: nothing to reconcile in the browser.
  return 0;
}
