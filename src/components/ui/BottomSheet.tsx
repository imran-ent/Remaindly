import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, View, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function BottomSheet({
  visible,
  onClose,
  title,
  children,
}: BottomSheetProps) {
  const [rendered, setRendered] = useState(visible);
  const backdrop = useSharedValue(0);
  const translateY = useSharedValue(500);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible) {
      setRendered(true);
      backdrop.value = withTiming(1, { duration: 220 });
      translateY.value = withSpring(0, { damping: 18, stiffness: 240 });
    } else if (rendered) {
      backdrop.value = withTiming(0, { duration: 180 });
      translateY.value = withTiming(500, { duration: 220 }, (finished) => {
        if (finished) setRendered(false);
      });
    }
  }, [visible, rendered, backdrop, translateY]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdrop.value,
  }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Modal
      visible={rendered}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end">
        <Animated.View
          className="absolute inset-0 bg-black/55"
          style={backdropStyle}
        >
          <Pressable className="flex-1" onPress={onClose} />
        </Animated.View>

        <Animated.View
          className="rounded-t-[32px] border-t border-hairline dark:border-slateborder bg-card dark:bg-slatecard px-6 pt-3"
          style={[sheetStyle, { paddingBottom: insets.bottom + 28 }]}
        >
          <View className="self-center mb-5 h-1 w-10 rounded-full bg-[#D7DCE5] dark:bg-[#3A4050]" />
          <Text className="mb-5 text-xl font-bold text-ink dark:text-[#F5F7FA]">
            {title}
          </Text>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}
