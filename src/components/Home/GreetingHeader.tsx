import { View, Text } from 'react-native';
import { AppIcon } from '@/components/ui/AppIcon';
import { PressableScale } from '@/components/ui/PressableScale';
import { formatTodayHeading, greetingForHour } from '@/utils/dates';

interface GreetingHeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export function GreetingHeader({
  isDark,
  onToggleTheme,
}: GreetingHeaderProps) {
  return (
    <View className="flex-row items-start justify-between">
      <View className="flex-1 pr-4">
        <Text className="text-[13px] font-semibold text-[#7E8798] dark:text-mist">
          {formatTodayHeading()}
        </Text>
        <Text className="mt-1 text-[30px] font-extrabold tracking-tight text-ink dark:text-[#F5F7FA]">
          {greetingForHour(new Date().getHours())} 👋
        </Text>
        <Text className="mt-1 text-[14px] text-[#7E8798] dark:text-mist">
          Stay ahead of every service &amp; bill.
        </Text>
      </View>

      <PressableScale
        onPress={onToggleTheme}
        accessibilityLabel="Toggle dark mode"
        className="h-11 w-11 items-center justify-center rounded-2xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard"
      >
        <AppIcon
          name={isDark ? 'sunny-outline' : 'moon-outline'}
          size={20}
          color={isDark ? '#F59E0B' : '#6366F1'}
        />
      </PressableScale>
    </View>
  );
}
