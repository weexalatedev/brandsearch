/**
 * Typed accessor for Cloudflare bindings, when running on Workers.
 *
 * On `next dev` (or any non-Workers runtime) `getCloudflareContext` is either
 * unavailable or returns an empty env, so callers must treat every binding as
 * optional — see src/lib/notifications/store.ts for the fallback pattern.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

import type { KVNamespaceLike } from "@/lib/cloudflare/kv";

interface EnvLike {
  NOTIFICATIONS_KV?: KVNamespaceLike;
}

/** Resolve the worker env, or an empty object outside Cloudflare. */
export function getWorkerEnv(): EnvLike {
  try {
    const ctx = getCloudflareContext();
    return (ctx?.env ?? {}) as EnvLike;
  } catch {
    return {};
  }
}

/** The KV namespace used for push subscriptions, when bound. */
export function notificationsKv(): KVNamespaceLike | null {
  return getWorkerEnv().NOTIFICATIONS_KV ?? null;
}
