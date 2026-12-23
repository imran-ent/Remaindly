import { Text, View } from 'react-native';
import { AppIcon } from '@/components/ui/AppIcon';
import { COLORS } from '@/constants/theme';
import type { MaintenanceHistoryEntry } from '@/types';
import { formatFullDate } from '@/utils/dates';

interface HistoryTimelineProps {
  entries: MaintenanceHistoryEntry[];
  totalSpent: number;
}

function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString(undefined, {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function HistoryTimeline({
  entries,
  totalSpent,
}: HistoryTimelineProps) {
  return (
    <View className="mt-6">
      <View className="flex-row items-end justify-between px-1">
        <View>
          <Text className="text-[18px] font-extrabold text-ink dark:text-[#F5F7FA]">
            Service History
          </Text>
          <Text className="mt-0.5 text-[12px] text-[#8A93A5]">
            {entries.length} {entries.length === 1 ? 'completion' : 'completions'}
          </Text>
        </View>
        {totalSpent > 0 ? (
          <View className="items-end">
            <Text className="text-[10px] font-semibold uppercase tracking-wide text-[#8A93A5]">
              Total spent
            </Text>
            <Text className="text-[18px] font-extrabold text-brand">
              {formatCurrency(totalSpent)}
            </Text>
          </View>
        ) : null}
      </View>

      {entries.length === 0 ? (
        <View className="mt-4 rounded-3xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard px-5 py-8 items-center">
          <AppIcon name="time-outline" size={26} color="#8A93A5" />
          <Text className="mt-2.5 text-[14px] font-bold text-ink dark:text-[#F5F7FA]">
            No completions yet
          </Text>
          <Text className="mt-1 text-center text-[12px] text-[#8A93A5]">
            Tap Mark Done to log your first service and start the timeline.
          </Text>
        </View>
      ) : (
        <View className="mt-4 rounded-3xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard p-5">
          {entries.map((entry, index) => (
            <View key={entry.id} className="flex-row">
              <View className="items-center">
                <View
                  className="h-3 w-3 rounded-full border-2"
                  style={{
                    borderColor: COLORS.emerald,
                    backgroundColor: COLORS.emerald,
                  }}
                />
                {index < entries.length - 1 ? (
                  <View className="mt-1 w-[2px] flex-1 bg-[#E6F8F1] dark:bg-[#223B34]" />
                ) : null}
              </View>

              <View className="ml-4 flex-1 pb-6 last:pb-0">
                <View className="flex-row items-start justify-between">
                  <View className="flex-1 pr-3">
                    <Text className="text-[14px] font-bold text-ink dark:text-[#F5F7FA]">
                      {formatFullDate(entry.completedAt)}
                    </Text>
                    <Text className="mt-0.5 text-[11px] font-medium text-[#8A93A5]">
                      Service completed
                    </Text>
                  </View>
                  {entry.cost !== null && entry.cost > 0 ? (
                    <View className="rounded-full bg-[#E6F8F1] dark:bg-[#1B302A] px-2.5 py-1">
                      <Text className="text-[11px] font-bold text-[#0B8C65] dark:text-[#34D399]">
                        {formatCurrency(entry.cost)}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {entry.note ? (
                  <Text className="mt-2 text-[12px] leading-5 text-[#6B7486] dark:text-[#B4BDCD]">
                    {entry.note}
                  </Text>
                ) : null}

                <View className="mt-2.5 flex-row items-center gap-1.5 rounded-xl bg-canvas dark:bg-[#12151B] px-3 py-2">
                  <AppIcon name="arrow-forward-outline" size={13} color={COLORS.emerald} />
                  <Text className="text-[11px] font-semibold text-[#7E8798] dark:text-mist">
                    Next due {formatFullDate(entry.nextDueAt)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
