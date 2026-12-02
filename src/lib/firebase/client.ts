/**
 * Firebase client SDK bootstrap for Firebase Cloud Messaging (web).
 *
 * Config comes from NEXT_PUBLIC_FIREBASE_* env vars. When they are absent the
 * app still runs — the notification UI simply reports that push is not
 * configured. `firebase/messaging` is imported lazily so the bundle stays lean
 * and SSR never touches browser-only APIs.
 */
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";

export const firebaseClientConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};

/** True when the minimum set of FCM env vars is present. */
export const isFirebaseConfigured = Boolean(
  firebaseClientConfig.apiKey &&
    firebaseClientConfig.projectId &&
    firebaseClientConfig.messagingSenderId &&
    firebaseClientConfig.appId,
);

function ensureApp(): FirebaseApp {
  return getApps().length ? getApp() : initializeApp(firebaseClientConfig);
}

/**
 * Resolve a Messaging instance, or null when FCM cannot run here
 * (not configured / no browser support / unsupported browser).
 */
export async function getMessagingOrNull(): Promise<
  import("firebase/messaging").Messaging | null
> {
  if (!isFirebaseConfigured || typeof window === "undefined") return null;
  try {
    const { getMessaging, isSupported } = await import("firebase/messaging");
    if (!(await isSupported())) return null;
    return getMessaging(ensureApp());
  } catch (error) {
    console.error("[firebase] failed to initialise messaging", error);
    return null;
  }
}
