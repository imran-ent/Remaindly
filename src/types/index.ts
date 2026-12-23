export type CategoryId =
  | 'vehicles'
  | 'home_batteries'
  | 'bills'
  | 'appliances'
  | 'custom';

export type IntervalUnit = 'days' | 'weeks' | 'months' | 'years';

export type ReminderOffset = 'on_day' | '3_days_before' | '1_week_before';

export type UrgencyStatus = 'overdue' | 'due_soon' | 'on_track';

export interface MaintenanceItem {
  id: string;
  name: string;
  category: CategoryId;
  iconKey: string;
  /** YYYY-MM-DD — purchase or last serviced date */
  lastServicedAt: string;
  /** YYYY-MM-DD — current next due date (may include snooze shift) */
  nextDueAt: string;
  intervalValue: number;
  intervalUnit: IntervalUnit;
  estimatedCost: number | null;
  notes: string | null;
  reminderOffsets: ReminderOffset[];
  /** HH:mm in local device time */
  reminderTime: string;
  /** YYYY-MM-DD if the reminder has been snoozed */
  snoozedUntil: string | null;
  createdAt: string;
  updatedAt: string;
  archived: boolean;
}

export interface MaintenanceHistoryEntry {
  id: string;
  itemId: string;
  /** YYYY-MM-DD */
  completedAt: string;
  /** Due date that was satisfied, if any */
  previousDueAt: string | null;
  /** YYYY-MM-DD computed after completion */
  nextDueAt: string;
  cost: number | null;
  note: string | null;
  createdAt: string;
}

export interface CreateItemInput {
  name: string;
  category: CategoryId;
  iconKey: string;
  lastServicedAt: string;
  intervalValue: number;
  intervalUnit: IntervalUnit;
  estimatedCost: number | null;
  notes: string | null;
  reminderOffsets: ReminderOffset[];
  reminderTime: string;
}

export type UpdateItemInput = Partial<CreateItemInput>;

export interface MarkDoneInput {
  cost?: number | null;
  note?: string | null;
}

export interface ItemTemplate {
  id: string;
  name: string;
  category: CategoryId;
  iconKey: string;
  intervalValue: number;
  intervalUnit: IntervalUnit;
  estimatedCost: number | null;
  notes: string;
  reminderOffsets: ReminderOffset[];
  reminderTime: string;
}
