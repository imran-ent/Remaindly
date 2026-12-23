import { cssInterop } from 'nativewind';
import Animated from 'react-native-reanimated';

/**
 * NativeWind only resolves `className` for components registered in its
 * interop map (core RN primitives are registered automatically). Register the
 * Reanimated primitives we style with `className` so utilities and animated
 * styles work together on iOS, Android, and web.
 *
 * Imported once for its side effects in `app/_layout.tsx`.
 */
cssInterop(Animated.View, { className: 'style' });
cssInterop(Animated.Text, { className: 'style' });
cssInterop(Animated.Image, { className: 'style' });
cssInterop(Animated.ScrollView, {
  className: 'style',
  contentContainerClassName: 'contentContainerStyle',
});
