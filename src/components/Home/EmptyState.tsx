import { Text, View } from 'react-native';
import { AppIcon } from '@/components/ui/AppIcon';
import { PressableScale } from '@/components/ui/PressableScale';
import { COLORS } from '@/constants/theme';

interface EmptyStateProps {
  filtered: boolean;
  onAdd: () => void;
  onClearFilter: () => void;
}

export function EmptyState({
  filtered,
  onAdd,
  onClearFilter,
}: EmptyStateProps) {
  return (
    <View className="mt-8 items-center rounded-3xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard px-6 py-10">
      <View
        className="h-16 w-16 items-center justify-center rounded-3xl"
        style={{ backgroundColor: '#E6F8F1' }}
      >
        <AppIcon name="calendar-outline" size={30} color={COLORS.emerald} />
      </View>
      <Text className="mt-4 text-[18px] font-bold text-ink dark:text-[#F5F7FA]">
        {filtered ? 'Nothing in this category yet' : 'Your reminders start here'}
      </Text>
      <Text className="mt-2 text-center text-[13px] leading-5 text-[#7E8798] dark:text-mist">
        {filtered
          ? 'Try another category, or add something new to keep track of.'
          : 'Add a filter, bill, or service and Remaidly will remind you right on time — even offline.'}
      </Text>
      <PressableScale
        onPress={filtered ? onClearFilter : onAdd}
        className="mt-6 rounded-full bg-brand px-6 py-3"
      >
        <Text className="text-[14px] font-bold text-white">
          {filtered ? 'Show all items' : 'Add your first reminder'}
        </Text>
      </PressableScale>
    </View>
  );
}
