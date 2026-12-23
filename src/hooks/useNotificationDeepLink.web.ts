/**
 * Web-only no-op: local notification responses are handled exclusively by the
 * native iOS/Android builds, so there is nothing to subscribe to in a browser.
 */
export function useNotificationDeepLink(): void {
  // Intentionally empty.
}
