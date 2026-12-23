import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { itemsRepository, type ScheduledNotificationRow } from '@/db/repository';
import {
  REMINDER_IDENTIFIER_PREFIX,
  buildReminderSchedule,
} from '@/services/reminderSchedule';
import type { ScheduledReminder } from '@/services/notifications.types';
import type { MaintenanceItem, ReminderOffset } from '@/types';
import { CATEGORY_MAP, REMINDER_OPTIONS } from '@/utils/categories';
import { formatFullDate } from '@/utils/dates';

export type { ScheduledReminder } from '@/services/notifications.types';
export { buildReminderSchedule } from '@/services/reminderSchedule';

const ANDROID_CHANNEL_ID = 'remaidly-maintenance';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: 'Maintenance reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 220, 120, 220],
    lightColor: '#10B981',
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    sound: 'default',
  });
}

/** Ask for notification permission. Safe to call repeatedly. */
export async function ensureNotificationPermissions(): Promise<boolean> {
  await ensureAndroidChannel();
  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === 'granted';
}

function buildContent(item: MaintenanceItem, offset: ReminderOffset) {
  const option = REMINDER_OPTIONS.find((o) => o.id === offset);
  const category = CATEGORY_MAP[item.category].shortLabel.toLowerCase();

  const title =
    offset === 'on_day'
      ? `${item.name} is due today`
      : `${item.name} · ${option?.label ?? 'reminder'}`;

  const body =
    offset === 'on_day'
      ? `Time for your ${category} care. Tap to view or mark it done.`
      : `Due ${formatFullDate(item.nextDueAt)}. Tap to view or mark it done.`;

  return {
    title,
    body,
    sound: 'default' as const,
    data: {
      itemId: item.id,
      offset,
      url: `/item/${item.id}`,
    },
  };
}

/** Cancel every local reminder belonging to an item (old due date included). */
export async function cancelItemNotifications(itemId: string): Promise<void> {
  const prefix = `${REMINDER_IDENTIFIER_PREFIX}${itemId}|`;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const matching = scheduled.filter((n) => n.identifier.startsWith(prefix));

  await Promise.all(
    matching.map((n) =>
      Notifications.cancelScheduledNotificationAsync(n.identifier).catch(() => undefined),
    ),
  );
  await itemsRepository.deleteNotificationRecords(itemId);
}

/**
 * Cancels an item's stale notifications and schedules fresh ones for its
 * current next due date, reminder offsets, and preferred time of day.
 */
export async function scheduleItemNotifications(
  item: MaintenanceItem,
  options: { cancelExisting?: boolean } = {},
): Promise<ScheduledReminder[]> {
  if (options.cancelExisting !== false) {
    await cancelItemNotifications(item.id);
  }

  await ensureAndroidChannel();
  const schedule = buildReminderSchedule(item);
  const now = new Date().toISOString();
  const records: ScheduledNotificationRow[] = [];
  const scheduled: ScheduledReminder[] = [];

  for (const entry of schedule) {
    try {
      await Notifications.scheduleNotificationAsync({
        identifier: entry.identifier,
        content: buildContent(item, entry.offset),
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: entry.triggerDate,
          channelId: ANDROID_CHANNEL_ID,
        },
      });

      scheduled.push(entry);
      records.push({
        id: entry.identifier,
        itemId: item.id,
        offsetKey: entry.offset,
        notificationIdentifier: entry.identifier,
        fireDate: entry.fireDate,
        createdAt: now,
      });
    } catch (error) {
      console.warn('[notifications] Failed to schedule reminder', entry.identifier, error);
    }
  }

  await itemsRepository.replaceNotificationRecords(item.id, records);
  return scheduled;
}

/**
 * Reconciles all device-scheduled notifications with the SQLite state.
 * Called on app startup so notifications remain accurate after restarts,
 * edits, snoozes, and completed services—fully offline.
 */
export async function rescheduleAllNotifications(
  items: MaintenanceItem[],
): Promise<number> {
  const permissions = await Notifications.getPermissionsAsync();
  if (permissions.status !== 'granted') return 0;

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const ours = scheduled.filter((n) =>
    n.identifier.startsWith(REMINDER_IDENTIFIER_PREFIX),
  );
  await Promise.all(
    ours.map((n) =>
      Notifications.cancelScheduledNotificationAsync(n.identifier).catch(() => undefined),
    ),
  );
  await itemsRepository.clearAllNotificationRecords();

  let count = 0;
  for (const item of items) {
    const result = await scheduleItemNotifications(item, { cancelExisting: false });
    count += result.length;
  }
  return count;
}
