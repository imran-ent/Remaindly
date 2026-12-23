import { useColorScheme } from 'nativewind';
import { View, Text } from 'react-native';
import type { UrgencyStatus } from '@/types';
import { STATUS_THEME } from '@/constants/theme';

interface StatusPillProps {
  status: UrgencyStatus;
  compact?: boolean;
}

export function StatusPill({ status, compact = false }: StatusPillProps) {
  const { colorScheme } = useColorScheme();
  const theme = STATUS_THEME[status];
  return (
    <View
      className="flex-row items-center self-start rounded-full"
      style={{
        backgroundColor:
          colorScheme === 'dark' ? theme.tintDark : theme.tintLight,
        paddingHorizontal: compact ? 9 : 12,
        paddingVertical: compact ? 4 : 6,
      }}
    >
      <View
        className="mr-1.5 rounded-full"
        style={{ width: 6, height: 6, backgroundColor: theme.color }}
      />
      <Text
        className="font-semibold tracking-wide"
        style={{
          color: theme.color,
          fontSize: compact ? 10 : 11,
          letterSpacing: 0.4,
        }}
      >
        {theme.label.toUpperCase()}
      </Text>
    </View>
  );
}
