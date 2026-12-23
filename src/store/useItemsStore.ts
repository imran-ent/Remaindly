import { Platform } from 'react-native';
import { create } from 'zustand';
// Native resolves `repository.ts` (Expo SQLite); web resolves `repository.web.ts` (localStorage).
import { itemsRepository } from '@/db/repository';
import {
  computeInitialNextDueAt,
  computeNextDueAfterCompletion,
  computeSnoozedDueAt,
  type SnoozeDays,
} from '@/services/maintenance';
import {
  cancelItemNotifications,
  ensureNotificationPermissions,
  rescheduleAllNotifications,
  scheduleItemNotifications,
} from '@/services/notifications';
import type {
  CategoryId,
  CreateItemInput,
  MaintenanceHistoryEntry,
  MaintenanceItem,
  MarkDoneInput,
  UpdateItemInput,
} from '@/types';
import { todayISO } from '@/utils/dates';

interface ItemsState {
  items: MaintenanceItem[];
  history: MaintenanceHistoryEntry[];
  categoryFilter: CategoryId | 'all';
  isLoaded: boolean;
  isBusy: boolean;
  error: string | null;

  hydrate: () => Promise<void>;
  refresh: () => Promise<void>;
  setCategoryFilter: (filter: CategoryId | 'all') => void;
  addItem: (input: CreateItemInput) => Promise<MaintenanceItem>;
  updateItem: (id: string, input: UpdateItemInput) => Promise<MaintenanceItem | null>;
  deleteItem: (id: string) => Promise<void>;
  markDone: (id: string, payload?: MarkDoneInput) => Promise<void>;
  snooze: (id: string, days: SnoozeDays) => Promise<void>;
  clearError: () => void;
}

async function safeSchedule(item: MaintenanceItem): Promise<void> {
  // Local notifications are native-only; web uses a no-op notification service.
  if (Platform.OS === 'web') return;
  try {
    await ensureNotificationPermissions();
    await scheduleItemNotifications(item);
  } catch (error) {
    console.warn('[remaidly] Could not schedule notifications:', error);
  }
}

async function safeCancel(itemId: string): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await cancelItemNotifications(itemId);
  } catch (error) {
    console.warn('[remaidly] Could not cancel notifications:', error);
  }
}

export const useItemsStore = create<ItemsState>((set, get) => ({
  items: [],
  history: [],
  categoryFilter: 'all',
  isLoaded: false,
  isBusy: false,
  error: null,

  hydrate: async () => {
    if (get().isLoaded) return;
    try {
      const [items, history] = await Promise.all([
        itemsRepository.getAll(),
        itemsRepository.getAllHistory(),
      ]);
      set({ items, history, isLoaded: true, error: null });
      if (Platform.OS !== 'web') {
        await rescheduleAllNotifications(items).catch((error) =>
          console.warn('[remaidly] Startup notification sync failed:', error),
        );
      }
    } catch (error) {
      console.error('[remaidly] hydrate failed:', error);
      set({
        isLoaded: true,
        error: 'Could not load your reminders. Please restart the app.',
      });
    }
  },

  refresh: async () => {
    try {
      const [items, history] = await Promise.all([
        itemsRepository.getAll(),
        itemsRepository.getAllHistory(),
      ]);
      set({ items, history, error: null });
    } catch (error) {
      console.error('[remaidly] refresh failed:', error);
      set({ error: 'Could not refresh your reminders.' });
    }
  },

  setCategoryFilter: (categoryFilter) => set({ categoryFilter }),

  addItem: async (input) => {
    set({ isBusy: true, error: null });
    try {
      const item = await itemsRepository.create(input);
      set((state) => ({ items: [...state.items, item], isBusy: false }));
      await safeSchedule(item);
      return item;
    } catch (error) {
      console.error('[remaidly] addItem failed:', error);
      set({ isBusy: false, error: 'Could not save this reminder.' });
      throw error;
    }
  },

  updateItem: async (id, input) => {
    set({ isBusy: true, error: null });
    try {
      const existing = await itemsRepository.getById(id);
      if (!existing) {
        set({ isBusy: false });
        return null;
      }

      const changes: UpdateItemInput & {
        nextDueAt?: string;
        snoozedUntil?: string | null;
      } = { ...input };

      const scheduleChanged =
        input.lastServicedAt !== undefined ||
        input.intervalValue !== undefined ||
        input.intervalUnit !== undefined;

      if (scheduleChanged) {
        const merged = { ...existing, ...input };
        changes.nextDueAt = computeInitialNextDueAt(merged);
        changes.snoozedUntil = null;
      }

      const updated = await itemsRepository.update(id, changes);
      if (updated) {
        set((state) => ({
          items: state.items.map((item) => (item.id === id ? updated : item)),
          isBusy: false,
        }));
        await safeSchedule(updated);
      } else {
        set({ isBusy: false });
      }
      return updated;
    } catch (error) {
      console.error('[remaidly] updateItem failed:', error);
      set({ isBusy: false, error: 'Could not update this reminder.' });
      throw error;
    }
  },

  /**
   * Smart auto-rollover: log the service, move nextDueAt forward from the
   * completion date, and replace the device's scheduled notifications.
   */
  markDone: async (id, payload = {}) => {
    const existing = get().items.find((item) => item.id === id);
    if (!existing) return;

    set({ isBusy: true, error: null });
    try {
      const completedAt = todayISO();
      const nextDueAt = computeNextDueAfterCompletion(existing, completedAt);
      const cost =
        payload.cost !== undefined ? payload.cost : existing.estimatedCost;
      const note = payload.note ?? null;

      const { item, entry } = await itemsRepository.completeService(id, {
        completedAt,
        nextDueAt,
        cost,
        note,
      });

      set((state) => ({
        items: state.items.map((current) => (current.id === id ? item : current)),
        history: [entry, ...state.history],
        isBusy: false,
      }));

      await safeSchedule(item);
    } catch (error) {
      console.error('[remaidly] markDone failed:', error);
      set({ isBusy: false, error: 'Could not mark this item as done.' });
      throw error;
    }
  },

  snooze: async (id, days) => {
    const existing = get().items.find((item) => item.id === id);
    if (!existing) return;

    set({ isBusy: true, error: null });
    try {
      const nextDueAt = computeSnoozedDueAt(existing, days);
      const updated = await itemsRepository.update(id, {
        nextDueAt,
        snoozedUntil: nextDueAt,
      });
      if (!updated) {
        set({ isBusy: false });
        return;
      }

      set((state) => ({
        items: state.items.map((item) => (item.id === id ? updated : item)),
        isBusy: false,
      }));
      await safeSchedule(updated);
    } catch (error) {
      console.error('[remaidly] snooze failed:', error);
      set({ isBusy: false, error: 'Could not snooze this reminder.' });
      throw error;
    }
  },

  deleteItem: async (id) => {
    set({ isBusy: true, error: null });
    try {
      await safeCancel(id);
      await itemsRepository.remove(id);
      set((state) => ({
        items: state.items.filter((item) => item.id !== id),
        history: state.history.filter((entry) => entry.itemId !== id),
        isBusy: false,
      }));
    } catch (error) {
      console.error('[remaidly] deleteItem failed:', error);
      set({ isBusy: false, error: 'Could not delete this reminder.' });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
