import * as Haptics from 'expo-haptics';
import { useColorScheme } from 'nativewind';
import { Text, View } from 'react-native';
import { AppIcon } from '@/components/ui/AppIcon';
import { CountdownRing } from '@/components/ui/CountdownRing';
import { PressableScale } from '@/components/ui/PressableScale';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { COLORS, SHADOW } from '@/constants/theme';
import type { MaintenanceItem } from '@/types';
import { CATEGORY_MAP } from '@/utils/categories';
import {
  formatFullDate,
  formatInterval,
  formatRelativeDays,
} from '@/utils/dates';
import { getUrgency } from '@/utils/urgency';

interface MaintenanceCardProps {
  item: MaintenanceItem;
  onPress: () => void;
  onMarkDone: () => void;
  disabled?: boolean;
}

export function MaintenanceCard({
  item,
  onPress,
  onMarkDone,
  disabled = false,
}: MaintenanceCardProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const urgency = getUrgency(item);
  const category = CATEGORY_MAP[item.category];
  const trackColor = isDark ? '#262A34' : '#EDF0F5';

  return (
    <PressableScale
      scaleTo={0.985}
      onPress={onPress}
      disabled={disabled}
      style={isDark ? SHADOW.cardDark : SHADOW.card}
      className="rounded-3xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard p-4"
    >
      <View className="flex-row items-center">
        <View
          className="h-12 w-12 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: isDark ? category.tintDark : category.tintLight,
          }}
        >
          <AppIcon name={item.iconKey || category.icon} size={23} color={category.color} />
        </View>

        <View className="ml-3.5 flex-1 pr-2">
          <Text
            numberOfLines={1}
            className="text-[16px] font-bold text-ink dark:text-[#F5F7FA]"
          >
            {item.name}
          </Text>
          <View className="mt-1.5 flex-row items-center gap-2">
            <View
              className="rounded-full px-2 py-0.5"
              style={{
                backgroundColor: isDark ? category.tintDark : category.tintLight,
              }}
            >
              <Text
                className="text-[10px] font-bold"
                style={{ color: category.color }}
              >
                {category.shortLabel.toUpperCase()}
              </Text>
            </View>
            <Text className="text-[11px] font-medium text-[#8A93A5]">
              {formatInterval(item.intervalValue, item.intervalUnit)}
            </Text>
          </View>
        </View>

        <CountdownRing
          progress={urgency.remainingFraction}
          size={54}
          strokeWidth={4.5}
          color={urgency.color}
          trackColor={trackColor}
        >
          <View className="items-center">
            <Text
              className="text-[15px] font-extrabold leading-none"
              style={{ color: urgency.color }}
            >
              {urgency.daysRemaining < 0 ? '!' : urgency.daysRemaining}
            </Text>
            <Text className="mt-0.5 text-[8px] font-semibold uppercase tracking-wide text-[#8A93A5]">
              {urgency.daysRemaining < 0
                ? 'late'
                : urgency.daysRemaining === 0
                  ? 'today'
                  : 'days'}
            </Text>
          </View>
        </CountdownRing>
      </View>

      <View className="mt-3.5">
        <ProgressBar
          progress={urgency.progress}
          color={urgency.color}
          trackColor={trackColor}
          height={4}
        />
      </View>

      <View className="mt-3.5 flex-row items-center justify-between border-t border-hairline dark:border-slateborder pt-3">
        <View className="flex-1 pr-3">
          <Text className="text-[12px] font-semibold text-ink dark:text-[#E6EAF2]">
            Due {formatFullDate(item.nextDueAt)}
          </Text>
          <Text
            className="mt-0.5 text-[11px] font-semibold"
            style={{ color: urgency.color }}
          >
            {formatRelativeDays(urgency.daysRemaining)}
            {item.snoozedUntil ? ' · Snoozed' : ''}
          </Text>
        </View>

        <PressableScale
          onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onMarkDone();
          }}
          disabled={disabled}
          accessibilityLabel={`Mark ${item.name} as done`}
          className="flex-row items-center gap-1.5 rounded-full px-3.5 py-2"
          style={{
            backgroundColor: isDark ? urgency.tintDark : urgency.tintLight,
          }}
        >
          <AppIcon
            name="checkmark-circle-outline"
            size={16}
            color={urgency.color}
          />
          <Text
            className="text-[12px] font-bold"
            style={{ color: urgency.color }}
          >
            Mark Done
          </Text>
        </PressableScale>
      </View>

      {urgency.status === 'overdue' ? (
        <View
          pointerEvents="none"
          className="absolute left-0 top-5 h-8 w-1 rounded-r-full"
          style={{ backgroundColor: COLORS.coral }}
        />
      ) : null}
    </PressableScale>
  );
}
