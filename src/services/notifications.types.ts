import type { ReminderOffset } from '@/types';
import type { ISODate } from '@/utils/dates';

export interface ScheduledReminder {
  offset: ReminderOffset;
  /** Deterministic identifier: `remaidly|<itemId>|<offset>|<dueDate>` */
  identifier: string;
  /** Calendar date the notification fires on (YYYY-MM-DD) */
  fireDate: ISODate;
  /** Exact local Date passed to the notification trigger */
  triggerDate: Date;
}
