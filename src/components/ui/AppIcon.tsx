import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import type { StyleProp, ViewStyle } from 'react-native';
import { COLORS } from '@/constants/theme';

interface AppIconProps {
  name: string;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function AppIcon({ name, size = 22, color, style }: AppIconProps) {
  const { colorScheme } = useColorScheme();
  const glyphMap = Ionicons.glyphMap;
  const iconName = name in glyphMap ? (name as keyof typeof glyphMap) : 'sparkles-outline';
  const resolvedColor =
    color ?? (colorScheme === 'dark' ? COLORS.darkInk : COLORS.ink);

  return (
    <Ionicons
      name={iconName}
      size={size}
      color={resolvedColor}
      style={style}
    />
  );
}
