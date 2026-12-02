/**
 * Storage for FCM push subscriptions.
 *
 * Primary backend is a Cloudflare KV namespace (`NOTIFICATIONS_KV`) so
 * subscriptions survive isolates and deploys. When the binding is missing
 * (e.g. `next dev` without wrangler) the store degrades to an in-process
 * Map — everything keeps working, data is just not durable.
 */
import { notificationsKv } from "@/lib/cloudflare/env";

export interface PushSubscription {
  token: string;
  topics: string[];
  createdAt: string;
  updatedAt: string;
  userAgent?: string;
}

const KEY_PREFIX = "push:";
const memory = new Map<string, PushSubscription>();

function withPrefix(token: string): string {
  return `${KEY_PREFIX}${token}`;
}

function stripPrefix(key: string): string {
  return key.slice(KEY_PREFIX.length);
}

/** Which backend is active — surfaced by the status API for debugging. */
export function storageBackend(): "kv" | "memory" {
  return notificationsKv() ? "kv" : "memory";
}

export async function saveSubscription(
  input: Omit<PushSubscription, "createdAt" | "updatedAt"> & {
    createdAt?: string;
  },
): Promise<PushSubscription> {
  const existing = await getSubscription(input.token);
  const now = new Date().toISOString();
  const subscription: PushSubscription = {
    token: input.token,
    topics: input.topics,
    userAgent: input.userAgent ?? existing?.userAgent,
    createdAt: existing?.createdAt ?? input.createdAt ?? now,
    updatedAt: now,
  };

  const kv = notificationsKv();
  if (kv) {
    await kv.put(withPrefix(input.token), JSON.stringify(subscription));
  } else {
    memory.set(input.token, subscription);
  }
  return subscription;
}

export async function getSubscription(
  token: string,
): Promise<PushSubscription | null> {
  const kv = notificationsKv();
  if (kv) {
    const raw = (await kv.get(withPrefix(token), {
      type: "json",
    })) as PushSubscription | null;
    return raw ?? null;
  }
  return memory.get(token) ?? null;
}

export async function deleteSubscription(token: string): Promise<void> {
  const kv = notificationsKv();
  if (kv) {
    await kv.delete(withPrefix(token));
  } else {
    memory.delete(token);
  }
}

/** All subscriptions, optionally filtered by topic. */
export async function listSubscriptions(
  topic?: string,
): Promise<PushSubscription[]> {
  const kv = notificationsKv();
  if (kv) {
    const out: PushSubscription[] = [];
    let cursor: string | undefined;
    do {
      const page = await kv.list({ prefix: KEY_PREFIX, cursor });
      for (const key of page.keys) {
        const raw = (await kv.get(key.name, {
          type: "json",
        })) as PushSubscription | null;
        if (raw?.token && (!topic || raw.topics?.includes(topic))) {
          out.push(raw);
        }
      }
      cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);
    return out;
  }

  return Array.from(memory.values()).filter(
    (sub) => !topic || sub.topics?.includes(topic),
  );
}
