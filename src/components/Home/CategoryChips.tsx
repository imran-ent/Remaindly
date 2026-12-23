import { ScrollView, Text, View } from 'react-native';
import { PressableScale } from '@/components/ui/PressableScale';
import type { CategoryId } from '@/types';
import { CATEGORY_FILTERS } from '@/utils/categories';

interface CategoryChipsProps {
  selected: CategoryId | 'all';
  counts: Record<string, number>;
  onSelect: (category: CategoryId | 'all') => void;
}

export function CategoryChips({
  selected,
  counts,
  onSelect,
}: CategoryChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingRight: 20 }}
      className="mt-6"
    >
      {CATEGORY_FILTERS.map((filter) => {
        const active = selected === filter.id;
        const count = counts[filter.id] ?? 0;
        return (
          <PressableScale
            key={filter.id}
            onPress={() => onSelect(filter.id)}
            className={`flex-row items-center gap-1.5 rounded-full border px-4 py-2.5 ${
              active
                ? 'border-brand bg-brand'
                : 'border-hairline dark:border-slateborder bg-card dark:bg-slatecard'
            }`}
          >
            <Text
              className={`text-[13px] font-semibold ${
                active ? 'text-white' : 'text-[#5B6475] dark:text-[#B4BDCD]'
              }`}
            >
              {filter.label}
            </Text>
            {count > 0 ? (
              <View
                className={`h-5 min-w-[20px] items-center justify-center rounded-full px-1 ${
                  active ? 'bg-white/25' : 'bg-[#F1F3F7] dark:bg-[#262A34]'
                }`}
              >
                <Text
                  className={`text-[10px] font-bold ${
                    active ? 'text-white' : 'text-[#7E8798] dark:text-mist'
                  }`}
                >
                  {count}
                </Text>
              </View>
            ) : null}
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}
