import type {
  CreateItemInput,
  MaintenanceHistoryEntry,
  MaintenanceItem,
  ReminderOffset,
  UpdateItemInput,
} from '@/types';

export interface ScheduledNotificationRow {
  id: string;
  itemId: string;
  offsetKey: ReminderOffset;
  notificationIdentifier: string;
  fireDate: string;
  createdAt: string;
}

export interface UpdateItemChanges extends UpdateItemInput {
  nextDueAt?: string;
  snoozedUntil?: string | null;
}

export interface CompleteServicePayload {
  completedAt: string;
  nextDueAt: string;
  cost: number | null;
  note: string | null;
}

/**
 * Storage contract shared by the native SQLite repository (`repository.ts`)
 * and the browser localStorage fallback (`repository.web.ts`).
 */
export interface ItemsRepository {
  getAll(): Promise<MaintenanceItem[]>;
  getById(id: string): Promise<MaintenanceItem | null>;
  create(input: CreateItemInput): Promise<MaintenanceItem>;
  update(id: string, changes: UpdateItemChanges): Promise<MaintenanceItem | null>;
  remove(id: string): Promise<void>;
  completeService(
    itemId: string,
    payload: CompleteServicePayload,
  ): Promise<{ item: MaintenanceItem; entry: MaintenanceHistoryEntry }>;
  getHistoryEntryById(id: string): Promise<MaintenanceHistoryEntry | null>;
  getHistory(itemId: string): Promise<MaintenanceHistoryEntry[]>;
  getAllHistory(): Promise<MaintenanceHistoryEntry[]>;
  replaceNotificationRecords(
    itemId: string,
    records: ScheduledNotificationRow[],
  ): Promise<void>;
  deleteNotificationRecords(itemId: string): Promise<void>;
  clearAllNotificationRecords(): Promise<void>;
}
