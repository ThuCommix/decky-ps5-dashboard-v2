import { Navigation } from "@decky/ui";
import { useEffect, useState } from "react";

function unread(): number {
  try {
    return Math.max(0, Number((window as any).NotificationStore?.m_nUnviewedNotifications) || 0);
  } catch {
    return 0;
  }
}

/** Handles both registration styles the client uses: `unregister()` and `Unregister()`. */
function cleanupOf(handle: any): (() => void) | undefined {
  if (!handle) return undefined;
  if (typeof handle.unregister === "function") return () => handle.unregister();
  if (typeof handle.Unregister === "function") return () => handle.Unregister();
  if (typeof handle === "function") return handle;
  return undefined;
}

/**
 * The unread notification count from Steam's own notification store. The store has no subscribable
 * value for the count, so the notification feed and the tray's callback list are both watched, with
 * a slow poll as the backstop (the tray can be changed by the client itself, e.g. an expiry).
 */
export function useUnreadNotifications(): number {
  const [count, setCount] = useState(unread);

  useEffect(() => {
    const apply = () =>
      setCount((prev) => {
        const next = unread();
        return prev === next ? prev : next;
      });

    const cleanups: (() => void)[] = [];
    const client = (window as any).SteamClient;
    try {
      const off = cleanupOf(client?.Notifications?.RegisterForNotifications?.(apply));
      if (off) cleanups.push(off);
    } catch {
      /* not in this client */
    }
    try {
      const off = cleanupOf((window as any).NotificationStore?.m_cbkNotificationTray?.Register?.(apply));
      if (off) cleanups.push(off);
    } catch {
      /* not subscribable */
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") apply();
    }, 10_000);

    return () => {
      for (const off of cleanups) {
        try {
          off();
        } catch {
          /* already dropped */
        }
      }
      window.clearInterval(timer);
    };
  }, []);

  return count;
}

/** Opens Steam's notification tray in the Quick Access menu, and marks the tray as seen. */
export function openNotifications() {
  try {
    (window as any).NotificationStore?.Viewed?.();
  } catch {
    /* older client */
  }
  try {
    // EQuickAccessTab.Notifications: the module that owns that enum isn't exported by @decky/ui.
    Navigation.OpenQuickAccessMenu(0 as any);
  } catch (e) {
    console.error("[ps5-dashboard] could not open notifications", e);
  }
}
