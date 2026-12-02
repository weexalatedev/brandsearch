/**
 * FCM HTTP v1 sender.
 *
 * Talks directly to `fcm.googleapis.com` with a service-account JWT signed via
 * Web Crypto (ES256 / P-256) — no `firebase-admin`, so it runs unchanged on
 * Cloudflare Workers, in Next server routes and in Node.
 *
 * Required env:
 *   FIREBASE_PROJECT_ID
 *   FIREBASE_CLIENT_EMAIL
 *   FIREBASE_PRIVATE_KEY   (PEM; literal "\n" escapes are handled)
 */

const OAUTH_TOKEN_URL = "https://oauth2.googleapis.com/token";
const MESSAGING_SCOPE = "https://www.googleapis.com/auth/firebase.messaging";

export interface FcmNotificationPayload {
  title: string;
  body?: string;
  /** URL opened when the notification is clicked. */
  url?: string;
  icon?: string;
  tag?: string;
}

export interface FcmSendResult {
  ok: boolean;
  /** 404/410 — the token is gone and should be pruned. */
  unregistered?: boolean;
  error?: string;
}

function projectId(): string | undefined {
  return process.env.FIREBASE_PROJECT_ID || undefined;
}

function clientEmail(): string | undefined {
  return process.env.FIREBASE_CLIENT_EMAIL || undefined;
}

function privateKeyPem(): string | undefined {
  const raw = process.env.FIREBASE_PRIVATE_KEY;
  if (!raw) return undefined;
  return raw.replace(/\\n/g, "\n");
}

/** True when all three service-account variables are present. */
export function isFcmConfigured(): boolean {
  return Boolean(projectId() && clientEmail() && privateKeyPem());
}

/* ------------------------------------------------------------------ */
/* Base64url helpers (no Buffer dependency — Workers-safe)             */
/* ------------------------------------------------------------------ */

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64ToBytes(base64: string): Uint8Array {
  const normalized = base64.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function pemToDer(pem: string): Uint8Array {
  const body = pem
    .replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "")
    .replace(/\s+/g, "");
  return base64ToBytes(body);
}

const textEncoder = new TextEncoder();

/* ------------------------------------------------------------------ */
/* Service-account JWT → OAuth2 access token                          */
/* ------------------------------------------------------------------ */

let cachedAccessToken: { token: string; expiresAt: number } | null = null;

async function signServiceAccountJwt(): Promise<string> {
  const email = clientEmail();
  const pem = privateKeyPem();
  if (!email || !pem) throw new Error("FCM service account is not configured");

  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToDer(pem) as unknown as ArrayBuffer,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );

  const now = Math.floor(Date.now() / 1000);
  const header = bytesToBase64Url(
    textEncoder.encode(JSON.stringify({ alg: "ES256", typ: "JWT" })),
  );
  const claims = {
    iss: email,
    scope: MESSAGING_SCOPE,
    aud: OAUTH_TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };
  const payload = bytesToBase64Url(textEncoder.encode(JSON.stringify(claims)));
  const data = textEncoder.encode(`${header}.${payload}`);
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    key,
    data as unknown as ArrayBuffer,
  );

  return `${header}.${payload}.${bytesToBase64Url(new Uint8Array(signature))}`;
}

/** Exchange the signed JWT for a short-lived OAuth2 access token (cached). */
export async function getFcmAccessToken(): Promise<string> {
  const now = Date.now();
  if (cachedAccessToken && cachedAccessToken.expiresAt > now + 60_000) {
    return cachedAccessToken.token;
  }

  const jwt = await signServiceAccountJwt();
  const res = await fetch(OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `FCM auth failed (${res.status}): ${detail.slice(0, 200)}`,
    );
  }

  const json = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!json.access_token) throw new Error("FCM auth returned no access token");

  cachedAccessToken = {
    token: json.access_token,
    expiresAt: now + (json.expires_in ?? 3600) * 1000,
  };
  return cachedAccessToken.token;
}

/* ------------------------------------------------------------------ */
/* Message sending                                                    */
/* ------------------------------------------------------------------ */

interface FcmWebpushMessage {
  message: {
    token?: string;
    topic?: string;
    notification?: { title: string; body?: string; image?: string };
    data?: Record<string, string>;
    webpush?: {
      notification?: Record<string, unknown>;
      fcmOptions?: { link?: string };
    };
  };
}

function buildMessage(
  payload: FcmNotificationPayload,
  target: { token?: string; topic?: string },
): FcmWebpushMessage {
  const data: Record<string, string> = {};
  if (payload.url) data.url = payload.url;
  if (payload.icon) data.icon = payload.icon;
  if (payload.tag) data.tag = payload.tag;

  const message: FcmWebpushMessage["message"] = {
    notification: { title: payload.title, body: payload.body },
  };
  if (target.token) message.token = target.token;
  if (target.topic) message.topic = target.topic;
  if (Object.keys(data).length) message.data = data;

  message.webpush = {
    notification: {
      icon: payload.icon ?? "/images/logo/logo.svg",
      badge: "/images/logo/logo.svg",
      tag: payload.tag ?? "brandsearch",
    },
  };
  if (payload.url) message.webpush.fcmOptions = { link: payload.url };

  return { message };
}

/** Send a single message via FCM HTTP v1. Never throws. */
export async function sendFcmMessage(
  payload: FcmNotificationPayload,
  target: { token?: string; topic?: string },
): Promise<FcmSendResult> {
  if (!isFcmConfigured()) {
    return { ok: false, error: "FCM is not configured" };
  }
  const id = projectId();

  try {
    const accessToken = await getFcmAccessToken();
    const res = await fetch(
      `https://fcm.googleapis.com/v1/projects/${id}/messages:send`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(buildMessage(payload, target)),
      },
    );

    if (res.ok) return { ok: true };

    const detail = await res.text().catch(() => "");
    const unregistered =
      res.status === 404 ||
      res.status === 410 ||
      /UNREGISTERED|INVALID_ARGUMENT.*token/i.test(detail);
    return {
      ok: false,
      unregistered: unregistered && Boolean(target.token),
      error: `FCM ${res.status}: ${detail.slice(0, 300)}`,
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "FCM send failed",
    };
  }
}

/** Run async tasks with bounded concurrency; collect results in order. */
export async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const runners = Array.from(
    { length: Math.min(limit, Math.max(items.length, 1)) },
    async () => {
      while (cursor < items.length) {
        const index = cursor;
        cursor += 1;
        results[index] = await worker(items[index], index);
      }
    },
  );
  await Promise.all(runners);
  return results;
}

