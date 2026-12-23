import { router, useFocusEffect } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { useCallback, useMemo } from 'react';
import {
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryChips } from '@/components/Home/CategoryChips';
import { EmptyState } from '@/components/Home/EmptyState';
import { GreetingHeader } from '@/components/Home/GreetingHeader';
import { MaintenanceCard } from '@/components/Home/MaintenanceCard';
import { SummaryBanner } from '@/components/Home/SummaryBanner';
import { AppIcon } from '@/components/ui/AppIcon';
import { PressableScale } from '@/components/ui/PressableScale';
import { SHADOW } from '@/constants/theme';
import { useItemsStore } from '@/store/useItemsStore';
import { useThemeStore } from '@/store/useThemeStore';
import { todayISO } from '@/utils/dates';
import { DUE_SOON_DAYS, getUrgency, sortItemsByUrgency } from '@/utils/urgency';

export default function HomeScreen() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const items = useItemsStore((state) => state.items);
  const categoryFilter = useItemsStore((state) => state.categoryFilter);
  const setCategoryFilter = useItemsStore((state) => state.setCategoryFilter);
  const markDone = useItemsStore((state) => state.markDone);
  const refresh = useItemsStore((state) => state.refresh);
  const isBusy = useItemsStore((state) => state.isBusy);
  const error = useItemsStore((state) => state.error);
  const clearError = useItemsStore((state) => state.clearError);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const today = todayISO();
  const sortedItems = useMemo(() => sortItemsByUrgency(items, today), [items, today]);

  const { overdueCount, dueSoonCount, onTrackCount, dueThisWeekCount, categoryCounts } =
    useMemo(() => {
      let overdue = 0;
      let dueSoon = 0;
      let onTrack = 0;
      let dueThisWeek = 0;
      const counts: Record<string, number> = { all: items.length };

      for (const item of items) {
        const urgency = getUrgency(item, today);
        if (urgency.status === 'overdue') overdue += 1;
        else if (urgency.status === 'due_soon') dueSoon += 1;
        else onTrack += 1;

        if (urgency.daysRemaining <= DUE_SOON_DAYS) dueThisWeek += 1;
        counts[item.category] = (counts[item.category] ?? 0) + 1;
      }

      return {
        overdueCount: overdue,
        dueSoonCount: dueSoon,
        onTrackCount: onTrack,
        dueThisWeekCount: dueThisWeek,
        categoryCounts: counts,
      };
    }, [items, today]);

  const visibleItems =
    categoryFilter === 'all'
      ? sortedItems
      : sortedItems.filter((item) => item.category === categoryFilter);

  return (
    <SafeAreaView
      edges={['top']}
      className="flex-1 bg-canvas dark:bg-charcoal"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={refresh}
            tintColor="#10B981"
          />
        }
      >
        <GreetingHeader
          isDark={isDark}
          onToggleTheme={() => toggleTheme(isDark)}
        />

        <SummaryBanner
          dueThisWeek={dueThisWeekCount}
          overdueCount={overdueCount}
          dueSoonCount={dueSoonCount}
          onTrackCount={onTrackCount}
        />

        <CategoryChips
          selected={categoryFilter}
          counts={categoryCounts}
          onSelect={setCategoryFilter}
        />

        {error ? (
          <View className="mt-5 flex-row items-center justify-between rounded-2xl border border-[#F7C7C7] bg-[#FEECEC] dark:border-[#5B2B30] dark:bg-[#352023] px-4 py-3">
            <Text className="flex-1 pr-3 text-[12px] font-semibold text-coral">
              {error}
            </Text>
            <PressableScale onPress={clearError}>
              <AppIcon name="close-outline" size={18} color="#EF4444" />
            </PressableScale>
          </View>
        ) : null}

        <View className="mt-7 flex-row items-center justify-between px-1">
          <Text className="text-[18px] font-extrabold text-ink dark:text-[#F5F7FA]">
            Your reminders
          </Text>
          <Text className="text-[12px] font-semibold text-[#8A93A5]">
            Sorted by urgency
          </Text>
        </View>

        {visibleItems.length === 0 ? (
          <EmptyState
            filtered={categoryFilter !== 'all'}
            onAdd={() => router.push('/add')}
            onClearFilter={() => setCategoryFilter('all')}
          />
        ) : (
          <View className="mt-3.5 gap-3.5">
            {visibleItems.map((item) => (
              <MaintenanceCard
                key={item.id}
                item={item}
                disabled={isBusy}
                onPress={() => router.push(`/item/${item.id}`)}
                onMarkDone={() => markDone(item.id).catch(() => undefined)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <PressableScale
        onPress={() => router.push('/add')}
        accessibilityLabel="Add a new reminder"
        style={SHADOW.fab}
        className="absolute bottom-6 right-5 h-[60px] w-[60px] items-center justify-center rounded-full bg-brand"
      >
        <AppIcon name="add-outline" size={30} color="#FFFFFF" />
      </PressableScale>
    </SafeAreaView>
  );
}
