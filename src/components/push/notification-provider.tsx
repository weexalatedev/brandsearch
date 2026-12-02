"use client";

/**
 * React context for FCM web-push subscriptions.
 *
 * Wraps src/lib/notifications/client.ts with UI state: permission, stored
 * token, subscribed topics, and optimistic updates. Foreground messages are
 * surfaced as sonner toasts. Everything is resilient — unsupported browsers
 * or a missing Firebase config simply flip booleans, never crash.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";

import {
  disablePush,
  enablePush,
  fetchPushStatus,
  onForegroundMessage,
  pushSupport,
  storedToken,
  type PushFailureReason,
} from "@/lib/notifications/client";

export interface PushContextValue {
  supported: boolean;
  configured: boolean;
  permission: NotificationPermission;
  subscribed: boolean;
  topics: string[];
  busy: boolean;
  /** True once the initial token/status check has completed. */
  ready: boolean;
  error?: PushFailureReason;
  enable: (topics: string[]) => Promise<boolean>;
  disable: () => Promise<boolean>;
  setTopics: (topics: string[]) => Promise<boolean>;
  sendTest: () => Promise<boolean>;
}

const PushContext = createContext<PushContextValue | null>(null);

const DEFAULT_TOPICS = ["new-brands", "brand-updates"];
const TOKEN_STORAGE_KEY = "brandsearch:push-token";

export function PushNotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [support] = useState(() => pushSupport());
  const [permission, setPermission] =
    useState<NotificationPermission>("default");
  const [subscribed, setSubscribed] = useState(false);
  const [topics, setTopicsState] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<PushFailureReason | undefined>();

  // Initial state: permission + server-side subscription status of the
  // token remembered in localStorage.
  useEffect(() => {
    let cancelled = false;
    if ("Notification" in window) setPermission(Notification.permission);

    const token = storedToken();
    if (!token) {
      setReady(true);
      return () => {
        cancelled = true;
      };
    }
    fetchPushStatus(token).then((status) => {
      if (cancelled) return;
      setSubscribed(status.active);
      setTopicsState(status.topics.length ? status.topics : []);
      if (!status.active) {
        try {
          window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        } catch {
          /* ignore */
        }
      }
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Foreground messages → toast (background ones are handled by the SW).
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    onForegroundMessage((payload) => {
      toast(payload.title ?? "BrandSearch", {
        description: payload.body,
        action: payload.url
          ? {
              label: "Open",
              onClick: () => {
                window.location.assign(payload.url as string);
              },
            }
          : undefined,
      });
    }).then((fn) => {
      if (cancelled) fn?.();
      else unsubscribe = fn;
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const enable = useCallback(async (nextTopics: string[]) => {
    setBusy(true);
    setError(undefined);
    const result = await enablePush(
      nextTopics.length ? nextTopics : DEFAULT_TOPICS,
    );
    setBusy(false);
    if (result.ok) {
      setSubscribed(true);
      setTopicsState(nextTopics.length ? nextTopics : DEFAULT_TOPICS);
      if ("Notification" in window) setPermission(Notification.permission);
      return true;
    }
    setError(result.reason);
    if (result.reason === "denied") {
      toast.error("Notifications blocked", {
        description:
          "Enable notifications for this site in your browser settings.",
      });
    } else if (result.reason === "not-configured") {
      toast.error("Push not configured", {
        description:
          "Set the NEXT_PUBLIC_FIREBASE_* and NEXT_PUBLIC_FIREBASE_VAPID_KEY env vars to enable FCM.",
      });
    } else {
      toast.error("Could not enable notifications");
    }
    return false;
  }, []);

  const disable = useCallback(async () => {
    setBusy(true);
    const ok = await disablePush();
    setBusy(false);
    if (ok) {
      setSubscribed(false);
      setTopicsState([]);
      toast.success("Notifications turned off");
    }
    return ok;
  }, []);

  /** Re-subscribe with an updated topic list (idempotent upsert). */
  const setTopics = useCallback(
    async (nextTopics: string[]) => {
      if (!subscribed) {
        setTopicsState(nextTopics);
        return true;
      }
      setBusy(true);
      const ok = await enable(nextTopics);
      setBusy(false);
      return ok;
    },
    [enable, subscribed],
  );

  const sendTest = useCallback(async () => {
    const token = storedToken();
    if (!token) {
      toast.error("Not subscribed yet");
      return false;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/notifications/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        toast.error("Test failed", { description: json.error });
        return false;
      }
      toast.success("Test sent", {
        description:
          "Check your notifications — foreground toasts appear here too.",
      });
      return true;
    } catch {
      toast.error("Test failed");
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const value = useMemo<PushContextValue>(
    () => ({
      supported: support.supported,
      configured: support.configured,
      permission,
      subscribed,
      topics,
      busy,
      ready,
      error,
      enable,
      disable,
      setTopics,
      sendTest,
    }),
    [
      support.supported,
      support.configured,
      permission,
      subscribed,
      topics,
      busy,
      ready,
      error,
      enable,
      disable,
      setTopics,
      sendTest,
    ],
  );

  return <PushContext.Provider value={value}>{children}</PushContext.Provider>;
}

export function usePush(): PushContextValue {
  const ctx = useContext(PushContext);
  if (!ctx) {
    throw new Error("usePush must be used within PushNotificationProvider");
  }
  return ctx;
}
