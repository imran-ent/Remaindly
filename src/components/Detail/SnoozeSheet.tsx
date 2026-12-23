import { Text, View } from 'react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { AppIcon } from '@/components/ui/AppIcon';
import { PressableScale } from '@/components/ui/PressableScale';
import { computeSnoozedDueAt, type SnoozeDays } from '@/services/maintenance';
import type { MaintenanceItem } from '@/types';
import { formatFullDate } from '@/utils/dates';

const OPTIONS: Array<{ days: SnoozeDays; label: string }> = [
  { days: 1, label: '1 day' },
  { days: 3, label: '3 days' },
  { days: 7, label: '1 week' },
];

interface SnoozeSheetProps {
  visible: boolean;
  item: MaintenanceItem | null;
  onClose: () => void;
  onSelect: (days: SnoozeDays) => void;
  busy?: boolean;
}

export function SnoozeSheet({
  visible,
  item,
  onClose,
  onSelect,
  busy = false,
}: SnoozeSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Snooze reminder">
      <Text className="mb-4 text-[13px] leading-5 text-[#7E8798] dark:text-mist">
        Push <Text className="font-bold text-ink dark:text-[#F5F7FA]">{item?.name}</Text>{' '}
        forward. Your reminder notifications will move with it.
      </Text>

      <View className="gap-2.5">
        {OPTIONS.map((option) => {
          const preview = item ? computeSnoozedDueAt(item, option.days) : null;
          return (
            <PressableScale
              key={option.days}
              disabled={busy || !item}
              onPress={() => onSelect(option.days)}
              className="flex-row items-center justify-between rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] px-4 py-4"
            >
              <View className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#FEF3DC] dark:bg-[#332A1D]">
                  <AppIcon name="alarm-outline" size={18} color="#F59E0B" />
                </View>
                <Text className="text-[15px] font-bold text-ink dark:text-[#F5F7FA]">
                  {option.label}
                </Text>
              </View>
              <Text className="text-[12px] font-semibold text-[#8A93A5]">
                {preview ? formatFullDate(preview) : ''}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      <PressableScale
        onPress={onClose}
        className="mt-4 items-center rounded-2xl py-3"
      >
        <Text className="text-[14px] font-semibold text-[#7E8798] dark:text-mist">
          Cancel
        </Text>
      </PressableScale>
    </BottomSheet>
  );
}
