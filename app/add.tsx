import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColorScheme } from 'nativewind';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IntervalSelector } from '@/components/AddItem/IntervalSelector';
import { ReminderSelector } from '@/components/AddItem/ReminderSelector';
import { TemplateCard } from '@/components/AddItem/TemplateCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { PressableScale } from '@/components/ui/PressableScale';
import { COLORS } from '@/constants/theme';
import { computeInitialNextDueAt } from '@/services/maintenance';
import { useItemsStore } from '@/store/useItemsStore';
import type { CategoryId, IntervalUnit, ReminderOffset } from '@/types';
import { CATEGORIES, CATEGORY_MAP, DEFAULT_REMINDER_OFFSETS } from '@/utils/categories';
import { confirmDestructive } from '@/utils/confirm';
import {
  formatFullDate,
  isValidISODate,
  isValidTime,
  parseISODateLocal,
  parseTimeLocal,
  todayISO,
} from '@/utils/dates';
import { goBackOrHome } from '@/utils/navigation';
import { TEMPLATES } from '@/utils/templates';

export default function AddItemScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const items = useItemsStore((state) => state.items);
  const addItem = useItemsStore((state) => state.addItem);
  const updateItem = useItemsStore((state) => state.updateItem);
  const deleteItem = useItemsStore((state) => state.deleteItem);
  const isBusy = useItemsStore((state) => state.isBusy);
  const isLoaded = useItemsStore((state) => state.isLoaded);

  const existing = useMemo(
    () => (id ? items.find((item) => item.id === id) ?? null : null),
    [id, items],
  );

  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId>('vehicles');
  const [iconKey, setIconKey] = useState(CATEGORY_MAP.vehicles.icon);
  const [lastServicedAt, setLastServicedAt] = useState(todayISO());
  const [intervalValue, setIntervalValue] = useState(30);
  const [intervalUnit, setIntervalUnit] = useState<IntervalUnit>('days');
  const [estimatedCost, setEstimatedCost] = useState('');
  const [notes, setNotes] = useState('');
  const [reminderOffsets, setReminderOffsets] = useState<ReminderOffset[]>(
    DEFAULT_REMINDER_OFFSETS,
  );
  const [reminderTime, setReminderTime] = useState('09:00');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!existing || initializedRef.current) return;
    initializedRef.current = true;
    setName(existing.name);
    setCategory(existing.category);
    setIconKey(existing.iconKey);
    setLastServicedAt(existing.lastServicedAt);
    setIntervalValue(existing.intervalValue);
    setIntervalUnit(existing.intervalUnit);
    setEstimatedCost(
      existing.estimatedCost !== null ? String(existing.estimatedCost) : '',
    );
    setNotes(existing.notes ?? '');
    setReminderOffsets(existing.reminderOffsets);
    setReminderTime(existing.reminderTime);
  }, [existing]);

  const nextDuePreview = useMemo(() => {
    if (!isValidISODate(lastServicedAt)) return null;
    return computeInitialNextDueAt({
      lastServicedAt,
      intervalValue: intervalValue || 1,
      intervalUnit,
    });
  }, [lastServicedAt, intervalValue, intervalUnit]);

  const applyTemplate = (templateId: string) => {
    const template = TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;
    Haptics.selectionAsync();
    setSelectedTemplateId(template.id);
    setName(template.name);
    setCategory(template.category);
    setIconKey(template.iconKey);
    setIntervalValue(template.intervalValue);
    setIntervalUnit(template.intervalUnit);
    setEstimatedCost(
      template.estimatedCost !== null ? String(template.estimatedCost) : '',
    );
    setNotes(template.notes);
    setReminderOffsets(template.reminderOffsets);
    setReminderTime(template.reminderTime);
    setLastServicedAt(todayISO());
    setError(null);
  };

  const selectCategory = (next: CategoryId) => {
    setCategory(next);
    setIconKey(CATEGORY_MAP[next].icon);
    setSelectedTemplateId(null);
  };

  const toggleOffset = (offset: ReminderOffset) => {
    setReminderOffsets((current) =>
      current.includes(offset)
        ? current.filter((item) => item !== offset)
        : [...current, offset],
    );
  };

  const handleSave = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Give this reminder a name first.');
      return;
    }
    if (!isValidISODate(lastServicedAt)) {
      setError('Choose a valid last serviced date (YYYY-MM-DD).');
      return;
    }
    if (!isValidTime(reminderTime)) {
      setError('Choose a valid reminder time (HH:MM, 24-hour).');
      return;
    }
    if (!Number.isFinite(intervalValue) || intervalValue < 1) {
      setError('Repeat interval must be at least 1.');
      return;
    }
    if (reminderOffsets.length === 0) {
      setError('Pick at least one reminder timing.');
      return;
    }

    const parsedCost = parseFloat(estimatedCost.replace(/[^0-9.]/g, ''));
    const cost =
      estimatedCost.trim() && Number.isFinite(parsedCost) && parsedCost >= 0
        ? parsedCost
        : null;

    const payload = {
      name: trimmedName,
      category,
      iconKey,
      lastServicedAt,
      intervalValue: Math.round(intervalValue),
      intervalUnit,
      estimatedCost: cost,
      notes: notes.trim() || null,
      reminderOffsets,
      reminderTime,
    };

    setError(null);
    try {
      if (isEditing && id) {
        await updateItem(id, payload);
      } else {
        await addItem(payload);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      goBackOrHome();
    } catch {
      setError('Could not save this reminder. Please try again.');
    }
  };

  const handleDelete = () => {
    if (!id) return;
    const alert = async () => {
      try {
        await deleteItem(id);
        router.dismissAll();
        router.replace('/');
      } catch {
        setError('Could not delete this reminder.');
      }
    };

    confirmDestructive({
      title: 'Delete reminder?',
      message: `This removes ${existing?.name ?? 'this item'} and its service history.`,
      onConfirm: () => void alert(),
    });
  };

  if (isEditing && !isLoaded && !existing) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-canvas dark:bg-charcoal">
        <ActivityIndicator color={COLORS.emerald} />
      </SafeAreaView>
    );
  }

  if (isEditing && !existing) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-canvas dark:bg-charcoal px-6">
        <AppIcon name="alert-circle-outline" size={42} color={COLORS.muted} />
        <Text className="mt-4 text-[18px] font-bold text-ink dark:text-[#F5F7FA]">
          Reminder unavailable
        </Text>
        <Text className="mt-2 text-center text-[13px] text-[#8A93A5]">
          This item may have been deleted.
        </Text>
        <PressableScale
          onPress={goBackOrHome}
          className="mt-6 rounded-full bg-brand px-6 py-3"
        >
          <Text className="font-bold text-white">Go back</Text>
        </PressableScale>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas dark:bg-charcoal">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="flex-row items-center justify-between px-5 pb-4 pt-2">
          <PressableScale
            onPress={goBackOrHome}
            accessibilityLabel="Close"
            className="h-10 w-10 items-center justify-center rounded-2xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard"
          >
            <AppIcon name="close-outline" size={21} />
          </PressableScale>
          <Text className="text-[18px] font-extrabold text-ink dark:text-[#F5F7FA]">
            {isEditing ? 'Edit Reminder' : 'New Reminder'}
          </Text>
          <View className="w-10" />
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 28 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {!isEditing ? (
            <View className="mt-1">
              <Text className="text-[13px] font-bold text-ink dark:text-[#F5F7FA]">
                Quick start
              </Text>
              <Text className="mt-0.5 text-[12px] text-[#8A93A5]">
                Tap a template, then save — just 2 taps.
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 10, marginTop: 12, paddingRight: 20 }}
              >
                {TEMPLATES.map((template) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    selected={selectedTemplateId === template.id}
                    onPress={() => applyTemplate(template.id)}
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* Details */}
          <View className="mt-6 rounded-3xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard p-5">
            <Text className="mb-4 text-[15px] font-extrabold text-ink dark:text-[#F5F7FA]">
              Details
            </Text>

            <Text className="mb-2 text-[12px] font-semibold text-[#7E8798] dark:text-mist">
              Item name
            </Text>
            <TextInput
              value={name}
              onChangeText={(text) => {
                setName(text);
                setSelectedTemplateId(null);
              }}
              placeholder="e.g. Car Oil Change"
              placeholderTextColor="#8A93A5"
              className="rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] px-4 py-3.5 text-[15px] font-semibold text-ink dark:text-[#F5F7FA]"
            />

            <Text className="mb-2.5 mt-5 text-[12px] font-semibold text-[#7E8798] dark:text-mist">
              Category
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.map((option) => {
                const active = category === option.id;
                return (
                  <PressableScale
                    key={option.id}
                    onPress={() => selectCategory(option.id)}
                    className={`flex-row items-center gap-1.5 rounded-full border px-3 py-2 ${
                      active
                        ? 'border-brand bg-[#E6F8F1] dark:bg-[#1B302A]'
                        : 'border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B]'
                    }`}
                  >
                    <AppIcon
                      name={option.icon}
                      size={14}
                      color={active ? COLORS.emerald : option.color}
                    />
                    <Text
                      className={`text-[12px] font-semibold ${
                        active
                          ? 'text-[#0B8C65] dark:text-[#34D399]'
                          : 'text-[#6B7486] dark:text-mist'
                      }`}
                    >
                      {option.label}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>

            <Text className="mb-2.5 mt-5 text-[12px] font-semibold text-[#7E8798] dark:text-mist">
              Purchase / Last serviced
            </Text>
            <View className="flex-row gap-2">
              <PressableScale
                onPress={() => setShowDatePicker((open) => !open)}
                className="flex-1 flex-row items-center justify-between rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] px-4 py-3.5"
              >
                <View className="flex-row items-center gap-2.5">
                  <AppIcon name="calendar-outline" size={18} color={COLORS.emerald} />
                  <Text className="text-[14px] font-bold text-ink dark:text-[#F5F7FA]">
                    {isValidISODate(lastServicedAt)
                      ? formatFullDate(lastServicedAt)
                      : 'Select a date'}
                  </Text>
                </View>
                <AppIcon name="chevron-down-outline" size={16} color="#8A93A5" />
              </PressableScale>
              <PressableScale
                onPress={() => {
                  setLastServicedAt(todayISO());
                  setShowDatePicker(false);
                }}
                className="items-center justify-center rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] px-4"
              >
                <Text className="text-[12px] font-bold text-brand">Today</Text>
              </PressableScale>
            </View>

            {showDatePicker && Platform.OS === 'web' ? (
              <View className="mt-3 rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] p-3.5">
                <Text className="mb-2 text-[11px] font-semibold text-[#7E8798] dark:text-mist">
                  Date (YYYY-MM-DD)
                </Text>
                <View className="flex-row items-center gap-2">
                  <TextInput
                    value={lastServicedAt}
                    onChangeText={setLastServicedAt}
                    placeholder="2026-12-23"
                    placeholderTextColor="#8A93A5"
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={10}
                    className="flex-1 rounded-xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard px-3.5 py-2.5 text-[14px] font-semibold text-ink dark:text-[#F5F7FA]"
                  />
                  <PressableScale
                    onPress={() => setShowDatePicker(false)}
                    className="rounded-xl bg-brand px-4 py-2.5"
                  >
                    <Text className="text-[12px] font-bold text-white">Done</Text>
                  </PressableScale>
                </View>
                {!isValidISODate(lastServicedAt) ? (
                  <Text className="mt-2 text-[11px] font-semibold text-coral">
                    Use the format YYYY-MM-DD, e.g. {todayISO()}.
                  </Text>
                ) : null}
              </View>
            ) : showDatePicker ? (
              <View className="mt-3 overflow-hidden rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B]">
                <DateTimePicker
                  value={parseISODateLocal(isValidISODate(lastServicedAt) ? lastServicedAt : todayISO())}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  maximumDate={new Date()}
                  themeVariant={isDark ? 'dark' : 'light'}
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(false);
                    if (event.type !== 'dismissed' && selectedDate) {
                      setLastServicedAt(todayISO(selectedDate));
                    }
                  }}
                />
              </View>
            ) : null}
          </View>

          {/* Repeat interval */}
          <View className="mt-4 rounded-3xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard p-5">
            <Text className="mb-4 text-[15px] font-extrabold text-ink dark:text-[#F5F7FA]">
              Repeat every
            </Text>
            <IntervalSelector
              value={intervalValue}
              unit={intervalUnit}
              onChangeValue={setIntervalValue}
              onChangeUnit={setIntervalUnit}
            />
            {nextDuePreview ? (
              <View className="mt-4 flex-row items-center gap-2 rounded-2xl bg-[#E6F8F1] dark:bg-[#1B302A] px-4 py-3">
                <AppIcon name="calendar-clear-outline" size={17} color={COLORS.emerald} />
                <Text className="text-[12px] font-semibold text-[#0B8C65] dark:text-[#34D399]">
                  Next due {formatFullDate(nextDuePreview)}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Reminder preferences */}
          <View className="mt-4 rounded-3xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard p-5">
            <Text className="mb-1 text-[15px] font-extrabold text-ink dark:text-[#F5F7FA]">
              Reminders
            </Text>
            <Text className="mb-4 text-[11px] text-[#8A93A5]">
              {Platform.OS === 'web'
                ? 'Local notifications are available in the iOS & Android app. On web, your reminder schedule is saved in this browser.'
                : 'Scheduled locally on your device — works without internet.'}
            </Text>
            <ReminderSelector
              offsets={reminderOffsets}
              time={reminderTime}
              onToggleOffset={toggleOffset}
              onPressTime={() => setShowTimePicker((open) => !open)}
            />
            {showTimePicker && Platform.OS === 'web' ? (
              <View className="mt-3 rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] p-3.5">
                <Text className="mb-2 text-[11px] font-semibold text-[#7E8798] dark:text-mist">
                  Preferred time (24-hour, HH:MM)
                </Text>
                <View className="flex-row items-center gap-2">
                  <TextInput
                    value={reminderTime}
                    onChangeText={setReminderTime}
                    placeholder="09:00"
                    placeholderTextColor="#8A93A5"
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={5}
                    className="flex-1 rounded-xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard px-3.5 py-2.5 text-[14px] font-semibold text-ink dark:text-[#F5F7FA]"
                  />
                  <PressableScale
                    onPress={() => setShowTimePicker(false)}
                    className="rounded-xl bg-brand px-4 py-2.5"
                  >
                    <Text className="text-[12px] font-bold text-white">Done</Text>
                  </PressableScale>
                </View>
                {!isValidTime(reminderTime) ? (
                  <Text className="mt-2 text-[11px] font-semibold text-coral">
                    Use 24-hour time like 09:00 or 18:30.
                  </Text>
                ) : null}
              </View>
            ) : showTimePicker ? (
              <View className="mt-3 overflow-hidden rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B]">
                <DateTimePicker
                  value={parseTimeLocal(isValidTime(reminderTime) ? reminderTime : '09:00')}
                  mode="time"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  themeVariant={isDark ? 'dark' : 'light'}
                  onChange={(event, selectedDate) => {
                    setShowTimePicker(false);
                    if (event.type !== 'dismissed' && selectedDate) {
                      const hh = String(selectedDate.getHours()).padStart(2, '0');
                      const mm = String(selectedDate.getMinutes()).padStart(2, '0');
                      setReminderTime(`${hh}:${mm}`);
                    }
                  }}
                />
              </View>
            ) : null}
          </View>

          {/* Optional */}
          <View className="mt-4 rounded-3xl border border-hairline dark:border-slateborder bg-card dark:bg-slatecard p-5">
            <Text className="mb-4 text-[15px] font-extrabold text-ink dark:text-[#F5F7FA]">
              Optional details
            </Text>

            <Text className="mb-2 text-[12px] font-semibold text-[#7E8798] dark:text-mist">
              Estimated cost
            </Text>
            <View className="flex-row items-center rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] px-4">
              <Text className="text-[15px] font-bold text-[#8A93A5]">$</Text>
              <TextInput
                value={estimatedCost}
                onChangeText={setEstimatedCost}
                placeholder="0.00"
                placeholderTextColor="#8A93A5"
                keyboardType="decimal-pad"
                className="flex-1 py-3.5 pl-2 text-[15px] font-semibold text-ink dark:text-[#F5F7FA]"
              />
            </View>

            <Text className="mb-2 mt-4 text-[12px] font-semibold text-[#7E8798] dark:text-mist">
              Notes
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Service details, brand, tips…"
              placeholderTextColor="#8A93A5"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              className="rounded-2xl border border-hairline dark:border-slateborder bg-canvas dark:bg-[#12151B] px-4 py-3.5 text-[14px] text-ink dark:text-[#F5F7FA]"
            />
          </View>

          {isEditing ? (
            <PressableScale
              onPress={handleDelete}
              className="mt-5 flex-row items-center justify-center gap-2 rounded-2xl border border-[#F7C7C7] dark:border-[#5B2B30] bg-[#FEECEC] dark:bg-[#352023] py-3.5"
            >
              <AppIcon name="trash-outline" size={17} color={COLORS.coral} />
              <Text className="text-[14px] font-bold text-coral">Delete reminder</Text>
            </PressableScale>
          ) : null}
        </ScrollView>

        <View className="border-t border-hairline dark:border-slateborder bg-card dark:bg-slatecard px-5 py-4">
          {error ? (
            <Text className="mb-2 text-[12px] font-semibold text-coral">{error}</Text>
          ) : null}
          <PressableScale
            onPress={handleSave}
            disabled={isBusy}
            className="items-center rounded-2xl bg-brand py-4"
          >
            <Text className="text-[15px] font-extrabold text-white">
              {isEditing ? 'Save Changes' : 'Create Reminder'}
            </Text>
          </PressableScale>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
