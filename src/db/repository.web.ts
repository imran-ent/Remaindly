import type {
  CompleteServicePayload,
  ItemsRepository,
  ScheduledNotificationRow,
  UpdateItemChanges,
} from '@/db/repository.types';
import type {
  CreateItemInput,
  MaintenanceHistoryEntry,
  MaintenanceItem,
} from '@/types';
import { addInterval } from '@/utils/dates';
import { createId } from '@/utils/id';

/**
 * Browser fallback for the native SQLite repository (Metro resolves this file
 * on `Platform.OS === 'web'`). Data is persisted in localStorage when
 * available, with an in-memory store as the last-resort fallback.
 */

const STORAGE_KEY = 'remaidly:v1:web-store';

interface WebDatabase {
  items: MaintenanceItem[];
  history: MaintenanceHistoryEntry[];
}

let memoryDatabase: WebDatabase = { items: [], history: [] };

function getLocalStorage(): Storage | null {
  try {
    if (typeof globalThis === 'undefined') return null;
    const storage = (globalThis as { localStorage?: Storage }).localStorage;
    return storage ?? null;
  } catch {
    return null;
  }
}

function isMaintenanceItem(value: unknown): value is MaintenanceItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<MaintenanceItem>;
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.nextDueAt === 'string' &&
    typeof item.intervalValue === 'number'
  );
}

function isHistoryEntry(value: unknown): value is MaintenanceHistoryEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<MaintenanceHistoryEntry>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.itemId === 'string' &&
    typeof entry.completedAt === 'string'
  );
}

function loadDatabase(): WebDatabase {
  const storage = getLocalStorage();
  if (!storage) return memoryDatabase;

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { items: [], history: [] };
    const parsed = JSON.parse(raw) as Partial<WebDatabase>;
    return {
      items: Array.isArray(parsed.items)
        ? parsed.items.filter(isMaintenanceItem)
        : [],
      history: Array.isArray(parsed.history)
        ? parsed.history.filter(isHistoryEntry)
        : [],
    };
  } catch {
    return { items: [], history: [] };
  }
}

function saveDatabase(db: WebDatabase): void {
  memoryDatabase = db;
  const storage = getLocalStorage();
  if (!storage) return;

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (error) {
    // Storage can be unavailable in private mode or when the quota is exceeded.
    console.warn('[remaidly] Web storage unavailable, keeping data in memory.', error);
  }
}

function cloneItem(item: MaintenanceItem): MaintenanceItem {
  return { ...item, reminderOffsets: [...item.reminderOffsets] };
}

function cloneHistory(entry: MaintenanceHistoryEntry): MaintenanceHistoryEntry {
  return { ...entry };
}

function sortItems(items: MaintenanceItem[]): MaintenanceItem[] {
  return [...items].sort(
    (a, b) => a.nextDueAt.localeCompare(b.nextDueAt) || a.name.localeCompare(b.name),
  );
}

function sortHistory(entries: MaintenanceHistoryEntry[]): MaintenanceHistoryEntry[] {
  return [...entries].sort(
    (a, b) =>
      b.completedAt.localeCompare(a.completedAt) ||
      b.createdAt.localeCompare(a.createdAt),
  );
}

export const itemsRepository: ItemsRepository = {
  async getAll(): Promise<MaintenanceItem[]> {
    const db = loadDatabase();
    return sortItems(db.items.filter((item) => !item.archived)).map(cloneItem);
  },

  async getById(id: string): Promise<MaintenanceItem | null> {
    const db = loadDatabase();
    const found = db.items.find((item) => item.id === id && !item.archived);
    return found ? cloneItem(found) : null;
  },

  async create(input: CreateItemInput): Promise<MaintenanceItem> {
    const db = loadDatabase();
    const now = new Date().toISOString();
    const item: MaintenanceItem = {
      id: createId(),
      name: input.name,
      category: input.category,
      iconKey: input.iconKey,
      lastServicedAt: input.lastServicedAt,
      nextDueAt: addInterval(
        input.lastServicedAt,
        input.intervalValue,
        input.intervalUnit,
      ),
      intervalValue: input.intervalValue,
      intervalUnit: input.intervalUnit,
      estimatedCost: input.estimatedCost,
      notes: input.notes,
      reminderOffsets: [...input.reminderOffsets],
      reminderTime: input.reminderTime,
      snoozedUntil: null,
      createdAt: now,
      updatedAt: now,
      archived: false,
    };

    saveDatabase({ ...db, items: [...db.items, item] });
    return cloneItem(item);
  },

  async update(
    id: string,
    changes: UpdateItemChanges,
  ): Promise<MaintenanceItem | null> {
    const db = loadDatabase();
    const existing = db.items.find(
      (item) => item.id === id && !item.archived,
    );
    if (!existing) return null;

    const updated: MaintenanceItem = {
      ...existing,
      ...changes,
      reminderOffsets: changes.reminderOffsets
        ? [...changes.reminderOffsets]
        : [...existing.reminderOffsets],
      updatedAt: new Date().toISOString(),
    };

    saveDatabase({
      ...db,
      items: db.items.map((item) => (item.id === id ? updated : item)),
    });
    return cloneItem(updated);
  },

  async remove(id: string): Promise<void> {
    const db = loadDatabase();
    saveDatabase({
      items: db.items.filter((item) => item.id !== id),
      history: db.history.filter((entry) => entry.itemId !== id),
    });
  },

  async completeService(
    itemId: string,
    payload: CompleteServicePayload,
  ): Promise<{ item: MaintenanceItem; entry: MaintenanceHistoryEntry }> {
    const db = loadDatabase();
    const current = db.items.find((item) => item.id === itemId);
    if (!current) throw new Error(`Item ${itemId} not found`);

    const now = new Date().toISOString();
    const updatedItem: MaintenanceItem = {
      ...current,
      lastServicedAt: payload.completedAt,
      nextDueAt: payload.nextDueAt,
      snoozedUntil: null,
      updatedAt: now,
    };
    const entry: MaintenanceHistoryEntry = {
      id: createId(),
      itemId,
      completedAt: payload.completedAt,
      previousDueAt: current.nextDueAt,
      nextDueAt: payload.nextDueAt,
      cost: payload.cost,
      note: payload.note,
      createdAt: now,
    };

    saveDatabase({
      items: db.items.map((item) => (item.id === itemId ? updatedItem : item)),
      history: [entry, ...db.history],
    });

    return { item: cloneItem(updatedItem), entry: cloneHistory(entry) };
  },

  async getHistoryEntryById(id: string): Promise<MaintenanceHistoryEntry | null> {
    const db = loadDatabase();
    const found = db.history.find((entry) => entry.id === id);
    return found ? cloneHistory(found) : null;
  },

  async getHistory(itemId: string): Promise<MaintenanceHistoryEntry[]> {
    const db = loadDatabase();
    return sortHistory(db.history.filter((entry) => entry.itemId === itemId)).map(
      cloneHistory,
    );
  },

  async getAllHistory(): Promise<MaintenanceHistoryEntry[]> {
    const db = loadDatabase();
    return sortHistory(db.history).map(cloneHistory);
  },

  // Local device notifications are not scheduled on web, so there are no
  // notification records to persist.
  async replaceNotificationRecords(
    _itemId: string,
    _records: ScheduledNotificationRow[],
  ): Promise<void> {},

  async deleteNotificationRecords(_itemId: string): Promise<void> {},

  async clearAllNotificationRecords(): Promise<void> {},
};
