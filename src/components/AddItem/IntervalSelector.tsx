import { Text, TextInput, View } from 'react-native';
import { PressableScale } from '@/components/ui/PressableScale';
import type { IntervalUnit } from '@/types';

const UNITS: Array<{ id: IntervalUnit; label: string }> = [
  { id: 'days', label: 'Days' },
  { id: 'weeks', label: 'Weeks' },
  { id: 'months', label: 'Months' },
  { id: 'years', label: 'Years' },
];

interface IntervalSelectorProps {
  value: number;
  unit: IntervalUnit;
  onChangeValue: (value: number) => void;
  onChangeUnit: (unit: IntervalUnit) => void;
}

export function IntervalSelector({
  value,
  unit,
  onChangeValue,
  onChangeUnit,
}: IntervalSelectorProps) {
  return (
    <View>
      <View className="flex-row items-center gap-3">
        <PressableScale
          onPress={() => onChangeValue(Math.max(1, value - 1))}
          className="h-11 w-11 items-center justify-center rounded-2xl border border-hairline dark:border-slateborder bg-[#F4F6F9] dark:bg-[#222630]"
        >
          <Text className="text-[22px] font-bold text-ink dark:text-[#F5F7FA]">−</Text>
        </PressableScale>

        <View className="h-11 w-16 items-center justify-center rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B]">
          <TextInput
            value={String(value)}
            onChangeText={(text) => {
              const parsed = parseInt(text.replace(/[^0-9]/g, ''), 10);
              onChangeValue(Number.isFinite(parsed) ? Math.min(999, Math.max(1, parsed)) : 1);
            }}
            keyboardType="number-pad"
            maxLength={3}
            textAlign="center"
            className="w-full text-[17px] font-extrabold text-ink dark:text-[#F5F7FA]"
          />
        </View>

        <PressableScale
          onPress={() => onChangeValue(Math.min(999, value + 1))}
          className="h-11 w-11 items-center justify-center rounded-2xl border border-hairline dark:border-slateborder bg-[#F4F6F9] dark:bg-[#222630]"
        >
          <Text className="text-[22px] font-bold text-ink dark:text-[#F5F7FA]">+</Text>
        </PressableScale>

        <View className="flex-1 flex-row flex-wrap justify-end gap-1.5">
          {UNITS.map((option) => {
            const active = unit === option.id;
            return (
              <PressableScale
                key={option.id}
                onPress={() => onChangeUnit(option.id)}
                className={`rounded-xl px-2.5 py-2 ${
                  active
                    ? 'bg-brand'
                    : 'border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B]'
                }`}
              >
                <Text
                  className={`text-[11px] font-bold ${
                    active ? 'text-white' : 'text-[#6B7486] dark:text-mist'
                  }`}
                >
                  {option.label}
                </Text>
              </PressableScale>
            );
          })}
        </View>
      </View>
    </View>
  );
}
