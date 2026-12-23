import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { PressableScale } from '@/components/ui/PressableScale';
import { COLORS } from '@/constants/theme';
import type { MaintenanceItem } from '@/types';
import { computeNextDueAfterCompletion } from '@/services/maintenance';
import { formatFullDate, todayISO } from '@/utils/dates';

interface MarkDoneSheetProps {
  visible: boolean;
  item: MaintenanceItem | null;
  onClose: () => void;
  onConfirm: (cost: number | null, note: string | null) => void;
  busy?: boolean;
}

export function MarkDoneSheet({
  visible,
  item,
  onClose,
  onConfirm,
  busy = false,
}: MarkDoneSheetProps) {
  const [cost, setCost] = useState('');
  const [note, setNote] = useState('');

  const nextDue = item ? computeNextDueAfterCompletion(item, todayISO()) : null;

  const handleConfirm = () => {
    const parsed = parseFloat(cost.replace(/[^0-9.]/g, ''));
    onConfirm(
      Number.isFinite(parsed) && parsed >= 0 ? parsed : null,
      note.trim() ? note.trim() : null,
    );
    setCost('');
    setNote('');
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Log service">
      {item ? (
        <>
          <Text className="mb-5 text-[13px] leading-5 text-[#7E8798] dark:text-mist">
            Mark <Text className="font-bold text-ink dark:text-[#F5F7FA]">{item.name}</Text>{' '}
            as done today. Your next due date will automatically roll over to{' '}
            <Text className="font-bold text-brand">{formatFullDate(nextDue!)}</Text>.
          </Text>

          <Text className="mb-2 text-[12px] font-semibold text-[#7E8798] dark:text-mist">
            Cost (optional)
          </Text>
          <View className="mb-4 flex-row items-center rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] px-4">
            <Text className="text-[15px] font-bold text-[#8A93A5]">$</Text>
            <TextInput
              value={cost}
              onChangeText={setCost}
              placeholder={item.estimatedCost !== null ? String(item.estimatedCost) : '0.00'}
              placeholderTextColor="#8A93A5"
              keyboardType="decimal-pad"
              className="flex-1 py-3.5 pl-2 text-[15px] font-semibold text-ink dark:text-[#F5F7FA]"
            />
          </View>

          <Text className="mb-2 text-[12px] font-semibold text-[#7E8798] dark:text-mist">
            Note (optional)
          </Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="e.g. Full synthetic oil, mechanic note…"
            placeholderTextColor="#8A93A5"
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            className="mb-5 rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] px-4 py-3.5 text-[14px] text-ink dark:text-[#F5F7FA]"
          />

          <PressableScale
            onPress={handleConfirm}
            disabled={busy}
            className="items-center rounded-2xl py-4"
            style={{ backgroundColor: COLORS.emerald }}
          >
            <Text className="text-[15px] font-extrabold text-white">
              Confirm &amp; schedule next reminder
            </Text>
          </PressableScale>
        </>
      ) : null}
    </BottomSheet>
  );
}
