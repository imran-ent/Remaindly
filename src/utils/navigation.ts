import { router } from 'expo-router';

/**
 * Navigate back when there is history to pop, otherwise land on the dashboard.
 * Prevents dead-end "Back"/"Close" buttons on deep links and web refreshes,
 * where the detail or modal screen is the first entry in the stack.
 */
export function goBackOrHome(): void {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}
