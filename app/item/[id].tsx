import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CountdownHero } from '@/components/Detail/CountdownHero';
import { HistoryTimeline } from '@/components/Detail/HistoryTimeline';
import { MarkDoneSheet } from '@/components/Detail/MarkDoneSheet';
import { SnoozeSheet } from '@/components/Detail/SnoozeSheet';
import { AppIcon } from '@/components/ui/AppIcon';
import { PressableScale } from '@/components/ui/PressableScale';
import { COLORS } from '@/constants/theme';
import { buildReminderSchedule } from '@/services/notifications';
import { useItemsStore } from '@/store/useItemsStore';
import { REMINDER_OPTIONS } from '@/utils/categories';
import { confirmDestructive } from '@/utils/confirm';
import { formatFullDate, formatTime12h } from '@/utils/dates';
import { goBackOrHome } from '@/utils/navigation';
import { getUrgency } from '@/utils/urgency';

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const items = useItemsStore((state) => state.items);
  const history = useItemsStore((state) => state.history);
  const markDone = useItemsStore((state) => state.markDone);
  const snooze = useItemsStore((state) => state.snooze);
  const isBusy = useItemsStore((state) => state.isBusy);
  const isLoaded = useItemsStore((state) => state.isLoaded);

  const [showSnooze, setShowSnooze] = useState(false);
  const [showMarkDone, setShowMarkDone] = useState(false);

  const item = useMemo(
    () => items.find((current) => current.id === id) ?? null,
    [id, items],
  );

  const itemHistory = useMemo(
    () => history.filter((entry) => entry.itemId === id),
    [history, id],
  );

  const totalSpent = useMemo(
    () =>
      itemHistory.reduce(
        (sum, entry) => sum + (entry.cost !== null ? entry.cost : 0),
        0,
      ),
    [itemHistory],
  );

  const upcoming = useMemo(
    () => (item ? buildReminderSchedule(item) : []),
    [item],
  );

  const handleDelete = () => {
    if (!item) return;
    confirmDestructive({
      title: 'Delete reminder?',
      message: `This removes ${item.name} and its service history.`,
      onConfirm: () => {
        void (async () => {
          try {
            await useItemsStore.getState().deleteItem(item.id);
            router.replace('/');
          } catch {
            // The store surfaces the error message on the dashboard.
          }
        })();
      },
    });
  };

  if (!isLoaded && !item) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-canvas dark:bg-charcoal">
        <ActivityIndicator color={COLORS.emerald} />
      </SafeAreaView>
    );
  }

  if (!item) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-canvas dark:bg-charcoal px-6">
        <AppIcon name="alert-circle-outline" size={42} color={COLORS.muted} />
        <Text className="mt-4 text-[18px] font-bold text-ink dark:text-[#F5F7FA]">
          Reminder not found
        </Text>
        <PressableScale
          onPress={goBackOrHome}
          className="mt-6 rounded-full bg-brand px-6 py-3"
        >
          <Text className="font-bold text-white">Back to home</Text>
        </PressableScale>
      </SafeAreaView>
    );
  }

  const urgency = getUrgency(item);

  return (
    <SafeAreaView
      edges={['top']}
      className="flex-1 bg-canvas dark:bg-charcoal"
    >
      <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
        <PressableScale
          onPress={goBackOrHome}
          accessibilityLabel="Back"
          className="h-10 w-10 items-center justify-center rounded-2xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard"
        >
          <AppIcon name="arrow-back-outline" size={21} />
        </PressableScale>

        <Text
          numberOfLines={1}
          className="flex-1 px-3 text-center text-[17px] font-extrabold text-ink dark:text-[#F5F7FA]"
        >
          Reminder Details
        </Text>

        <View className="flex-row gap-1.5">
          <PressableScale
            onPress={() => router.push(`/add?id=${item.id}`)}
            accessibilityLabel="Edit reminder"
            className="h-10 w-10 items-center justify-center rounded-2xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard"
          >
            <AppIcon name="create-outline" size={19} />
          </PressableScale>
          <PressableScale
            onPress={handleDelete}
            accessibilityLabel="Delete reminder"
            className="h-10 w-10 items-center justify-center rounded-2xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard"
          >
            <AppIcon name="trash-outline" size={19} color={COLORS.coral} />
          </PressableScale>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        <CountdownHero
          item={item}
          urgency={urgency}
          busy={isBusy}
          onMarkDone={() => {
            Haptics.selectionAsync();
            setShowMarkDone(true);
          }}
          onSnooze={() => {
            Haptics.selectionAsync();
            setShowSnooze(true);
          }}
        />

        {item.notes ? (
          <View className="mt-4 rounded-3xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard p-5">
            <View className="flex-row items-center gap-2">
              <AppIcon name="document-text-outline" size={17} color={COLORS.indigo} />
              <Text className="text-[14px] font-extrabold text-ink dark:text-[#F5F7FA]">
                Notes
              </Text>
            </View>
            <Text className="mt-2 text-[13px] leading-5 text-[#6B7486] dark:text-[#B4BDCD]">
              {item.notes}
            </Text>
          </View>
        ) : null}

        <View className="mt-4 rounded-3xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard p-5">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <AppIcon name="notifications-outline" size={17} color={COLORS.emerald} />
              <Text className="text-[14px] font-extrabold text-ink dark:text-[#F5F7FA]">
                Upcoming reminders
              </Text>
            </View>
            <View className="flex-row items-center gap-1 rounded-full bg-[#E6F8F1] dark:bg-[#1B302A] px-2.5 py-1">
              <AppIcon
                name={Platform.OS === 'web' ? 'globe-outline' : 'cloud-offline-outline'}
                size={12}
                color={COLORS.emerald}
              />
              <Text className="text-[10px] font-bold text-[#0B8C65] dark:text-[#34D399]">
                {Platform.OS === 'web' ? 'WEB PREVIEW' : 'OFFLINE'}
              </Text>
            </View>
          </View>

          {Platform.OS === 'web' ? (
            <Text className="mt-3 text-[12px] leading-5 text-[#8A93A5]">
              Local device notifications are available in the iOS and Android app.
              On web, snooze and auto-rollover still update your due date and history.
            </Text>
          ) : upcoming.length === 0 ? (
            <Text className="mt-3 text-[12px] leading-5 text-[#8A93A5]">
              No future notifications are scheduled for this reminder yet. Marking
              it done will schedule the next cycle automatically.
            </Text>
          ) : (
            <View className="mt-3 gap-2">
              {upcoming.map((entry) => {
                const option = REMINDER_OPTIONS.find((o) => o.id === entry.offset);
                return (
                  <View
                    key={entry.identifier}
                    className="flex-row items-center justify-between rounded-2xl bg-canvas dark:bg-[#12151B] px-3.5 py-3"
                  >
                    <View className="flex-row items-center gap-2.5">
                      <View className="h-8 w-8 items-center justify-center rounded-xl bg-[#E6F8F1] dark:bg-[#1B302A]">
                        <AppIcon name="alarm-outline" size={16} color={COLORS.emerald} />
                      </View>
                      <Text className="text-[13px] font-semibold text-ink dark:text-[#F5F7FA]">
                        {option?.label ?? 'Reminder'}
                      </Text>
                    </View>
                    <Text className="text-[11px] font-semibold text-[#8A93A5]">
                      {formatFullDate(entry.fireDate)} · {formatTime12h(item.reminderTime)}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <HistoryTimeline entries={itemHistory} totalSpent={totalSpent} />
      </ScrollView>

      <SnoozeSheet
        visible={showSnooze}
        item={item}
        busy={isBusy}
        onClose={() => setShowSnooze(false)}
        onSelect={async (days) => {
          try {
            await snooze(item.id, days);
            setShowSnooze(false);
          } catch {
            setShowSnooze(false);
          }
        }}
      />

      <MarkDoneSheet
        visible={showMarkDone}
        item={item}
        busy={isBusy}
        onClose={() => setShowMarkDone(false)}
        onConfirm={async (cost, note) => {
          try {
            await markDone(item.id, { cost, note });
            setShowMarkDone(false);
          } catch {
            setShowMarkDone(false);
          }
        }}
      />
    </SafeAreaView>
  );
}
