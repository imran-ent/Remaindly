import { cssInterop } from 'nativewind';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

// Register the animated Pressable with NativeWind so `className` resolves to
// styles on web and native (unregistered custom components drop `className`).
const AnimatedPressable = cssInterop(
  Animated.createAnimatedComponent(Pressable),
  { className: 'style' },
);

type PressableScaleProps = Omit<PressableProps, 'style'> & {
  scaleTo?: number;
  style?: StyleProp<ViewStyle>;
};

/** Pressable with a subtle spring micro-interaction. */
export function PressableScale({
  children,
  scaleTo = 0.96,
  onPressIn,
  onPressOut,
  style,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      {...rest}
      style={[style, animatedStyle]}
      onPressIn={(event) => {
        scale.value = withSpring(scaleTo, { damping: 15, stiffness: 420 });
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        scale.value = withSpring(1, { damping: 12, stiffness: 320 });
        onPressOut?.(event);
      }}
    >
      {children}
    </AnimatedPressable>
  );
}
