import { View, Text } from 'react-native';
import { COLORS } from '@/constants/theme';

interface SummaryBannerProps {
  dueThisWeek: number;
  overdueCount: number;
  dueSoonCount: number;
  onTrackCount: number;
}

export function SummaryBanner({
  dueThisWeek,
  overdueCount,
  dueSoonCount,
  onTrackCount,
}: SummaryBannerProps) {
  const stats = [
    { label: 'Overdue', value: overdueCount, color: '#FCA5A5' },
    { label: 'Due soon', value: dueSoonCount, color: '#FCD34D' },
    { label: 'On track', value: onTrackCount, color: '#A7F3D0' },
  ];

  return (
    <View
      className="mt-6 overflow-hidden rounded-3xl p-5"
      style={{ backgroundColor: '#0B7A5A' }}
    >
      {/* Decorative wallet-style rings */}
      <View
        pointerEvents="none"
        className="absolute -right-10 -top-12 h-44 w-44 rounded-full border border-white/15"
      />
      <View
        pointerEvents="none"
        className="absolute -right-2 -top-4 h-28 w-28 rounded-full border border-white/15"
      />
      <View
        pointerEvents="none"
        className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full"
        style={{ backgroundColor: 'rgba(16, 185, 129, 0.35)' }}
      />

      <Text className="text-[11px] font-bold uppercase tracking-[2px] text-white/70">
        Your maintenance pulse
      </Text>
      <Text className="mt-2 text-[26px] font-extrabold leading-tight text-white">
        {dueThisWeek > 0 ? `${dueThisWeek} due this week` : 'All caught up ✨'}
      </Text>
      <Text className="mt-1 text-[13px] text-white/75">
        {dueThisWeek > 0
          ? 'A little care today keeps surprises away.'
          : 'Everything is on schedule. Nice work!'}
      </Text>

      <View className="mt-5 flex-row gap-2.5">
        {stats.map((stat) => (
          <View
            key={stat.label}
            className="flex-1 rounded-2xl px-3 py-3"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.13)' }}
          >
            <Text
              className="text-[22px] font-extrabold"
              style={{ color: stat.color }}
            >
              {stat.value}
            </Text>
            <Text className="mt-0.5 text-[11px] font-medium text-white/80">
              {stat.label}
            </Text>
          </View>
        ))}
      </View>

      <View
        pointerEvents="none"
        className="absolute bottom-0 left-0 right-0 h-[3px]"
        style={{ backgroundColor: COLORS.emerald }}
      />
    </View>
  );
}
