/**
 * Browser-side helpers for Firebase Cloud Messaging web push.
 *
 * Flow: request permission → register the service worker → get an FCM token
 * (VAPID) → register it with /api/notifications/subscribe. Everything degrades
 * gracefully: unsupported browsers and missing config resolve to a typed
 * failure instead of throwing.
 */
import {
  getMessagingOrNull,
  isFirebaseConfigured,
} from "@/lib/firebase/client";

export type PushFailureReason =
  | "unsupported"
  | "denied"
  | "not-configured"
  | "error";

export interface PushEnableResult {
  ok: boolean;
  reason?: PushFailureReason;
  token?: string;
}

const STORAGE_KEY = "brandsearch:push-token";

const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ?? "";

/** Static browser capability + config report for the notification UI. */
export function pushSupport(): {
  supported: boolean;
  configured: boolean;
  reason?: PushFailureReason;
} {
  if (typeof window === "undefined") {
    return { supported: false, configured: isFirebaseConfigured };
  }
  const supported = "serviceWorker" in navigator && "Notification" in window;
  return {
    supported,
    configured: isFirebaseConfigured && Boolean(VAPID_KEY),
    reason: !supported ? "unsupported" : undefined,
  };
}

async function registerServiceWorker(): Promise<ServiceWorkerRegistration> {
  return navigator.serviceWorker.register("/firebase-messaging-sw.js");
}

/** Ask the user for notification permission (no-op when already decided). */
export async function requestPermission(): Promise<NotificationPermission> {
  if (!("Notification" in window)) return "denied";
  if (Notification.permission !== "default") return Notification.permission;
  try {
    return await Notification.requestPermission();
  } catch {
    return "denied";
  }
}

/** Enable push: permission → SW → FCM token → subscribe on the server. */
export async function enablePush(topics: string[]): Promise<PushEnableResult> {
  const support = pushSupport();
  if (!support.supported) return { ok: false, reason: "unsupported" };
  if (!support.configured) return { ok: false, reason: "not-configured" };

  const permission = await requestPermission();
  if (permission !== "granted") return { ok: false, reason: "denied" };

  try {
    const messaging = await getMessagingOrNull();
    if (!messaging) return { ok: false, reason: "unsupported" };

    const registration = await registerServiceWorker();
    const { getToken } = await import("firebase/messaging");
    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
    });
    if (!token) return { ok: false, reason: "error" };

    const res = await fetch("/api/notifications/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        topics,
        userAgent: navigator.userAgent,
      }),
    });
    if (!res.ok) return { ok: false, reason: "error" };

    try {
      window.localStorage.setItem(STORAGE_KEY, token);
    } catch {
      /* private mode — subscription still works, just not remembered */
    }
    return { ok: true, token };
  } catch (error) {
    console.error("[push] enable failed", error);
    return { ok: false, reason: "error" };
  }
}

/** Disable push: delete the FCM token and remove the server subscription. */
export async function disablePush(): Promise<boolean> {
  try {
    const messaging = await getMessagingOrNull();
    if (messaging) {
      const { deleteToken } = await import("firebase/messaging");
      await deleteToken(messaging).catch(() => undefined);
    }
    let token: string | null = null;
    try {
      token = window.localStorage.getItem(STORAGE_KEY);
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    if (token) {
      await fetch("/api/notifications/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
    }
    return true;
  } catch (error) {
    console.error("[push] disable failed", error);
    return false;
  }
}

export interface PushStatus {
  active: boolean;
  topics: string[];
  backend?: string;
}

/** Ask the server whether a stored token is still subscribed. */
export async function fetchPushStatus(token: string): Promise<PushStatus> {
  try {
    const res = await fetch(
      `/api/notifications/status?token=${encodeURIComponent(token)}`,
    );
    if (!res.ok) return { active: false, topics: [] };
    return (await res.json()) as PushStatus;
  } catch {
    return { active: false, topics: [] };
  }
}

/** Stored token from a previous subscription, if any. */
export function storedToken(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Subscribe to foreground messages; returns an unsubscribe function. */
export async function onForegroundMessage(
  handler: (payload: { title?: string; body?: string; url?: string }) => void,
): Promise<() => void> {
  const messaging = await getMessagingOrNull();
  if (!messaging) return () => {};
  const { onMessage } = await import("firebase/messaging");
  return onMessage(messaging, (payload) => {
    handler({
      title: payload.notification?.title,
      body: payload.notification?.body,
      url:
        (payload.data?.url as string | undefined) ??
        (payload.fcmOptions?.link as string | undefined),
    });
  });
}
