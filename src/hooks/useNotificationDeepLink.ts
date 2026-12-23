import { useLastNotificationResponse } from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';

/**
 * Native-only: when the app is opened from a Remaidly reminder notification,
 * jump straight to that item's detail screen.
 */
export function useNotificationDeepLink(): void {
  const router = useRouter();
  const lastNotificationResponse = useLastNotificationResponse();
  const handledNotificationRef = useRef<string | null>(null);

  useEffect(() => {
    if (!lastNotificationResponse) return;

    const identifier = lastNotificationResponse.notification.request.identifier;
    if (handledNotificationRef.current === identifier) return;
    handledNotificationRef.current = identifier;

    const itemId =
      lastNotificationResponse.notification.request.content.data?.itemId;
    if (typeof itemId === 'string') {
      router.push(`/item/${itemId}`);
    }
  }, [lastNotificationResponse, router]);
}
