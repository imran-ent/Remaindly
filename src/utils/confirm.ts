import { Alert, Platform } from 'react-native';

interface ConfirmDestructiveOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
}

/**
 * Cross-platform destructive confirmation dialog.
 *
 * `Alert.alert` is a no-op in react-native-web, so the browser uses the native
 * `window.confirm` dialog instead. Falls back to running the action when no
 * dialog implementation exists at all (e.g. non-DOM test environments).
 */
export function confirmDestructive({
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
}: ConfirmDestructiveOptions): void {
  if (Platform.OS === 'web') {
    const confirmFn = (
      globalThis as { confirm?: (text: string) => boolean }
    ).confirm;
    if (typeof confirmFn === 'function') {
      if (confirmFn(`${title}\n\n${message}`)) onConfirm();
    } else {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: cancelLabel, style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
