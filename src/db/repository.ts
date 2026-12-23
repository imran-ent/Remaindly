import { getDatabase } from '@/db/database';
import type {
  CompleteServicePayload,
  ItemsRepository,
  ScheduledNotificationRow,
  UpdateItemChanges,
} from '@/db/repository.types';
import type {
  CategoryId,
  CreateItemInput,
  IntervalUnit,
  MaintenanceHistoryEntry,
  MaintenanceItem,
  ReminderOffset,
} from '@/types';
import { addInterval } from '@/utils/dates';
import { createId } from '@/utils/id';

export type { ScheduledNotificationRow } from '@/db/repository.types';

interface ItemRow {
  id: string;
  name: string;
  category: CategoryId;
  icon_key: string;
  last_serviced_at: string;
  next_due_at: string;
  interval_value: number;
  interval_unit: IntervalUnit;
  estimated_cost: number | null;
  notes: string | null;
  reminder_offsets: string;
  reminder_time: string;
  snoozed_until: string | null;
  created_at: string;
  updated_at: string;
  archived: number;
}

interface HistoryRow {
  id: string;
  item_id: string;
  completed_at: string;
  previous_due_at: string | null;
  next_due_at: string;
  cost: number | null;
  note: string | null;
  created_at: string;
}

function parseOffsets(json: string): ReminderOffset[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? (parsed as ReminderOffset[]) : ['on_day'];
  } catch {
    return ['on_day'];
  }
}

function mapItem(row: ItemRow): MaintenanceItem {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    iconKey: row.icon_key,
    lastServicedAt: row.last_serviced_at,
    nextDueAt: row.next_due_at,
    intervalValue: row.interval_value,
    intervalUnit: row.interval_unit,
    estimatedCost: row.estimated_cost,
    notes: row.notes,
    reminderOffsets: parseOffsets(row.reminder_offsets),
    reminderTime: row.reminder_time,
    snoozedUntil: row.snoozed_until,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    archived: row.archived === 1,
  };
}

function mapHistory(row: HistoryRow): MaintenanceHistoryEntry {
  return {
    id: row.id,
    itemId: row.item_id,
    completedAt: row.completed_at,
    previousDueAt: row.previous_due_at,
    nextDueAt: row.next_due_at,
    cost: row.cost,
    note: row.note,
    createdAt: row.created_at,
  };
}

const ITEM_COLUMNS = `
  id, name, category, icon_key, last_serviced_at, next_due_at,
  interval_value, interval_unit, estimated_cost, notes,
  reminder_offsets, reminder_time, snoozed_until, created_at, updated_at, archived
`;

export const itemsRepository: ItemsRepository = {
  async getAll(): Promise<MaintenanceItem[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ItemRow>(
      `SELECT ${ITEM_COLUMNS} FROM items WHERE archived = 0 ORDER BY next_due_at ASC`,
    );
    return rows.map(mapItem);
  },

  async getById(id: string): Promise<MaintenanceItem | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ItemRow>(
      `SELECT ${ITEM_COLUMNS} FROM items WHERE id = ? AND archived = 0`,
      [id],
    );
    return row ? mapItem(row) : null;
  },

  async create(input: CreateItemInput): Promise<MaintenanceItem> {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const id = createId();
    const nextDueAt = addInterval(
      input.lastServicedAt,
      input.intervalValue,
      input.intervalUnit,
    );

    await db.runAsync(
      `INSERT INTO items (
        id, name, category, icon_key, last_serviced_at, next_due_at,
        interval_value, interval_unit, estimated_cost, notes,
        reminder_offsets, reminder_time, snoozed_until, created_at, updated_at, archived
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, 0)`,
      [
        id,
        input.name,
        input.category,
        input.iconKey,
        input.lastServicedAt,
        nextDueAt,
        input.intervalValue,
        input.intervalUnit,
        input.estimatedCost,
        input.notes,
        JSON.stringify(input.reminderOffsets),
        input.reminderTime,
        now,
        now,
      ],
    );

    const created = await this.getById(id);
    if (!created) throw new Error('Failed to load newly created item');
    return created;
  },

  async update(id: string, changes: UpdateItemChanges): Promise<MaintenanceItem | null> {
    const existing = await this.getById(id);
    if (!existing) return null;

    const merged: MaintenanceItem = {
      ...existing,
      ...changes,
      updatedAt: new Date().toISOString(),
    };

    const db = await getDatabase();
    await db.runAsync(
      `UPDATE items SET
        name = ?, category = ?, icon_key = ?, last_serviced_at = ?,
        next_due_at = ?, interval_value = ?, interval_unit = ?,
        estimated_cost = ?, notes = ?, reminder_offsets = ?,
        reminder_time = ?, snoozed_until = ?, updated_at = ?
      WHERE id = ?`,
      [
        merged.name,
        merged.category,
        merged.iconKey,
        merged.lastServicedAt,
        merged.nextDueAt,
        merged.intervalValue,
        merged.intervalUnit,
        merged.estimatedCost,
        merged.notes,
        JSON.stringify(merged.reminderOffsets),
        merged.reminderTime,
        merged.snoozedUntil,
        merged.updatedAt,
        id,
      ],
    );

    return this.getById(id);
  },

  async remove(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM items WHERE id = ?', [id]);
  },

  /** Persists a completed service, the rolled-over due date, and its history entry atomically. */
  async completeService(
    itemId: string,
    payload: CompleteServicePayload,
  ): Promise<{ item: MaintenanceItem; entry: MaintenanceHistoryEntry }> {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const historyId = createId();

    await db.withTransactionAsync(async () => {
      const current = await db.getFirstAsync<ItemRow>(
        `SELECT ${ITEM_COLUMNS} FROM items WHERE id = ?`,
        [itemId],
      );
      if (!current) throw new Error(`Item ${itemId} not found`);

      await db.runAsync(
        `UPDATE items SET
          last_serviced_at = ?, next_due_at = ?, snoozed_until = NULL, updated_at = ?
        WHERE id = ?`,
        [payload.completedAt, payload.nextDueAt, now, itemId],
      );

      await db.runAsync(
        `INSERT INTO maintenance_history (
          id, item_id, completed_at, previous_due_at, next_due_at, cost, note, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          historyId,
          itemId,
          payload.completedAt,
          current.next_due_at,
          payload.nextDueAt,
          payload.cost,
          payload.note,
          now,
        ],
      );
    });

    const item = await this.getById(itemId);
    if (!item) throw new Error('Item disappeared after completion');
    const entry = await this.getHistoryEntryById(historyId);
    if (!entry) throw new Error('History entry missing after completion');
    return { item, entry };
  },

  async getHistoryEntryById(id: string): Promise<MaintenanceHistoryEntry | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<HistoryRow>(
      'SELECT * FROM maintenance_history WHERE id = ?',
      [id],
    );
    return row ? mapHistory(row) : null;
  },

  async getHistory(itemId: string): Promise<MaintenanceHistoryEntry[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<HistoryRow>(
      `SELECT * FROM maintenance_history
       WHERE item_id = ?
       ORDER BY completed_at DESC, created_at DESC`,
      [itemId],
    );
    return rows.map(mapHistory);
  },

  async getAllHistory(): Promise<MaintenanceHistoryEntry[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<HistoryRow>(
      'SELECT * FROM maintenance_history ORDER BY completed_at DESC, created_at DESC',
    );
    return rows.map(mapHistory);
  },

  async replaceNotificationRecords(
    itemId: string,
    records: ScheduledNotificationRow[],
  ): Promise<void> {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        'DELETE FROM scheduled_notifications WHERE item_id = ?',
        [itemId],
      );
      for (const record of records) {
        await db.runAsync(
          `INSERT INTO scheduled_notifications (
            id, item_id, offset_key, notification_identifier, fire_date, created_at
          ) VALUES (?, ?, ?, ?, ?, ?)`,
          [
            record.id,
            record.itemId,
            record.offsetKey,
            record.notificationIdentifier,
            record.fireDate,
            record.createdAt,
          ],
        );
      }
    });
  },

  async deleteNotificationRecords(itemId: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'DELETE FROM scheduled_notifications WHERE item_id = ?',
      [itemId],
    );
  },

  async clearAllNotificationRecords(): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM scheduled_notifications');
  },
};
