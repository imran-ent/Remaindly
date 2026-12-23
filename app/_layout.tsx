import '../global.css';
import '@/lib/nativewindInterop';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/theme';
import { useNotificationDeepLink } from '@/hooks/useNotificationDeepLink';
import { useItemsStore } from '@/store/useItemsStore';
import { useThemeStore } from '@/store/useThemeStore';

export default function RootLayout() {
  const preference = useThemeStore((state) => state.preference);
  const systemScheme = useSystemColorScheme();
  const { colorScheme, setColorScheme } = useColorScheme();
  const hydrate = useItemsStore((state) => state.hydrate);

  // Resolve 'system' to an explicit scheme. NativeWind's web runtime strips the
  // `<html class="dark">` marker when given 'system', which would leave CSS
  // `dark:` utilities out of sync with JS-driven colors whenever the browser
  // prefers dark mode. Passing 'dark' | 'light' keeps both in lockstep.
  const effectiveScheme: 'dark' | 'light' =
    preference === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : preference;

  // Native: opens the matching item when launched from a notification.
  // Web: resolves to `useNotificationDeepLink.web.ts`, a safe no-op.
  useNotificationDeepLink();

  useEffect(() => {
    setColorScheme(effectiveScheme);
  }, [effectiveScheme, setColorScheme]);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const isDark = colorScheme === 'dark';
    // expo-system-ui is web-safe (updates document.body backgroundColor there)
    // and updates the native root background on iOS/Android.
    SystemUI.setBackgroundColorAsync(
      isDark ? COLORS.darkBackground : COLORS.lightBackground,
    ).catch(() => undefined);
  }, [colorScheme]);

  const isDark = colorScheme === 'dark';

  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: isDark
                ? COLORS.darkBackground
                : COLORS.lightBackground,
            },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen
            name="add"
            options={{
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen
            name="item/[id]"
            options={{ animation: 'slide_from_right' }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
