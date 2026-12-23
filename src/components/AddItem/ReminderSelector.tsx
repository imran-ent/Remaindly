import { Text, View } from 'react-native';
import { AppIcon } from '@/components/ui/AppIcon';
import { PressableScale } from '@/components/ui/PressableScale';
import { COLORS } from '@/constants/theme';
import type { ReminderOffset } from '@/types';
import { REMINDER_OPTIONS } from '@/utils/categories';
import { formatTime12h } from '@/utils/dates';

interface ReminderSelectorProps {
  offsets: ReminderOffset[];
  time: string;
  onToggleOffset: (offset: ReminderOffset) => void;
  onPressTime: () => void;
}

export function ReminderSelector({
  offsets,
  time,
  onToggleOffset,
  onPressTime,
}: ReminderSelectorProps) {
  return (
    <View>
      <Text className="mb-2.5 text-[12px] font-semibold text-[#7E8798] dark:text-mist">
        Notify me
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {[...REMINDER_OPTIONS].reverse().map((option) => {
          const active = offsets.includes(option.id);
          return (
            <PressableScale
              key={option.id}
              onPress={() => onToggleOffset(option.id)}
              className={`flex-row items-center gap-1.5 rounded-full border px-3.5 py-2 ${
                active
                  ? 'border-brand bg-[#E6F8F1] dark:bg-[#1B302A]'
                  : 'border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B]'
              }`}
            >
              <AppIcon
                name={active ? 'checkmark-circle' : 'ellipse-outline'}
                size={15}
                color={active ? COLORS.emerald : '#8A93A5'}
              />
              <Text
                className={`text-[12px] font-semibold ${
                  active ? 'text-[#0B8C65] dark:text-[#34D399]' : 'text-[#6B7486] dark:text-mist'
                }`}
              >
                {option.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      <PressableScale
        onPress={onPressTime}
        className="mt-3 flex-row items-center justify-between rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] px-4 py-3.5"
      >
        <View className="flex-row items-center gap-2.5">
          <AppIcon name="time-outline" size={18} color={COLORS.emerald} />
          <Text className="text-[13px] font-semibold text-[#7E8798] dark:text-mist">
            Preferred time
          </Text>
        </View>
        <Text className="text-[14px] font-bold text-ink dark:text-[#F5F7FA]">
          {formatTime12h(time)}
        </Text>
      </PressableScale>
    </View>
  );
}
