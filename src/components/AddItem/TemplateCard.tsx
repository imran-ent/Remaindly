import { Text, View } from 'react-native';
import { useColorScheme } from 'nativewind';
import { AppIcon } from '@/components/ui/AppIcon';
import { PressableScale } from '@/components/ui/PressableScale';
import type { ItemTemplate } from '@/types';
import { CATEGORY_MAP } from '@/utils/categories';
import { formatInterval } from '@/utils/dates';

interface TemplateCardProps {
  template: ItemTemplate;
  selected: boolean;
  onPress: () => void;
}

export function TemplateCard({
  template,
  selected,
  onPress,
}: TemplateCardProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const category = CATEGORY_MAP[template.category];

  return (
    <PressableScale
      onPress={onPress}
      className={`w-[158px] rounded-2xl border p-3.5 ${
        selected
          ? 'border-brand bg-[#ECFDF5] dark:bg-[#142C27]'
          : 'border-hairline dark:border-slateborder bg-card dark:bg-slatecard'
      }`}
    >
      <View
        className="h-10 w-10 items-center justify-center rounded-xl"
        style={{
          backgroundColor: isDark ? category.tintDark : category.tintLight,
        }}
      >
        <AppIcon name={template.iconKey} size={20} color={category.color} />
      </View>
      <Text
        numberOfLines={2}
        className="mt-3 text-[13px] font-bold leading-4 text-ink dark:text-[#F5F7FA]"
      >
        {template.name}
      </Text>
      <Text className="mt-1.5 text-[11px] font-medium text-[#8A93A5]">
        {formatInterval(template.intervalValue, template.intervalUnit)}
      </Text>
    </PressableScale>
  );
}
