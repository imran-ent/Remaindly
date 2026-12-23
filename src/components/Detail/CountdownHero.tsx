import { Text, View } from 'react-native';
import { useColorScheme } from 'nativewind';
import { CountdownRing } from '@/components/ui/CountdownRing';
import { PressableScale } from '@/components/ui/PressableScale';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { StatusPill } from '@/components/ui/StatusPill';
import type { MaintenanceItem } from '@/types';
import { CATEGORY_MAP } from '@/utils/categories';
import { formatFullDate, formatInterval } from '@/utils/dates';
import type { UrgencyInfo } from '@/utils/urgency';

interface CountdownHeroProps {
  item: MaintenanceItem;
  urgency: UrgencyInfo;
  onMarkDone: () => void;
  onSnooze: () => void;
  busy?: boolean;
}

export function CountdownHero({
  item,
  urgency,
  onMarkDone,
  onSnooze,
  busy = false,
}: CountdownHeroProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const category = CATEGORY_MAP[item.category];
  const trackColor = isDark ? '#262A34' : '#EDF0F5';
  const absDays = Math.abs(urgency.daysRemaining);

  return (
    <View className="rounded-3xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard p-6">
      <View className="items-center">
        <StatusPill status={urgency.status} />

        <View className="mt-5">
          <CountdownRing
            progress={urgency.remainingFraction}
            size={184}
            strokeWidth={12}
            color={urgency.color}
            trackColor={trackColor}
          >
            <View className="items-center">
              <Text
                className="text-[46px] font-extrabold leading-none tracking-tight"
                style={{ color: urgency.color }}
              >
                {urgency.status === 'overdue' ? `-${absDays}` : urgency.daysRemaining}
              </Text>
              <Text className="mt-1 text-[12px] font-bold uppercase tracking-[1.5px] text-[#8A93A5]">
                {urgency.status === 'overdue'
                  ? absDays === 1
                    ? 'day late'
                    : 'days late'
                  : urgency.daysRemaining === 1
                    ? 'day left'
                    : 'days left'}
              </Text>
            </View>
          </CountdownRing>
        </View>

        <Text className="mt-5 text-[13px] font-medium text-[#7E8798] dark:text-mist">
          Next service due
        </Text>
        <Text className="mt-1 text-[20px] font-extrabold text-ink dark:text-[#F5F7FA]">
          {formatFullDate(item.nextDueAt)}
        </Text>

        {item.snoozedUntil ? (
          <View className="mt-3 flex-row items-center gap-1.5 rounded-full bg-[#FEF3DC] dark:bg-[#332A1D] px-3 py-1">
            <Text className="text-[11px] font-semibold text-gold">
              Snoozed until {formatFullDate(item.snoozedUntil)}
            </Text>
          </View>
        ) : null}
      </View>

      <View className="mt-7">
        <View className="mb-2 flex-row items-center justify-between">
          <Text className="text-[11px] font-semibold text-[#8A93A5]">
            Cycle progress
          </Text>
          <Text className="text-[11px] font-semibold text-[#8A93A5]">
            {Math.round(urgency.progress * 100)}% complete
          </Text>
        </View>
        <ProgressBar
          progress={urgency.progress}
          color={urgency.color}
          trackColor={trackColor}
          height={7}
        />
      </View>

      <View className="mt-5 flex-row gap-3">
        <PressableScale
          onPress={onMarkDone}
          disabled={busy}
          className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-brand py-4"
        >
          <Text className="text-[15px] font-extrabold text-white">Mark Done</Text>
        </PressableScale>
        <PressableScale
          onPress={onSnooze}
          disabled={busy}
          className="flex-row items-center justify-center gap-1.5 rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] px-4 py-4"
        >
          <Text className="text-[14px] font-bold text-ink dark:text-[#F5F7FA]">
            Snooze
          </Text>
        </PressableScale>
      </View>

      <View
        className="mt-5 flex-row items-center justify-between border-t border-hairline dark:border-slateborder pt-4"
      >
        <View>
          <Text className="text-[11px] font-medium text-[#8A93A5]">Last serviced</Text>
          <Text className="mt-0.5 text-[13px] font-bold text-ink dark:text-[#F5F7FA]">
            {formatFullDate(item.lastServicedAt)}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-[11px] font-medium text-[#8A93A5]">Repeat</Text>
          <View className="mt-0.5 flex-row items-center gap-1.5">
            <Text
              className="text-[11px] font-bold"
              style={{ color: category.color }}
            >
              {category.shortLabel}
            </Text>
            <Text className="text-[13px] font-bold text-ink dark:text-[#F5F7FA]">
              {formatInterval(item.intervalValue, item.intervalUnit)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
