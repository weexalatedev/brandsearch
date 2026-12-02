/**
 * Ambient Cloudflare bindings for the OpenNext worker (see wrangler.jsonc).
 *
 * OpenNext's own types declare the `CloudflareEnv` base (ASSETS, cache
 * bindings, …); here we only add the optional binding used by this app.
 *
 * `NOTIFICATIONS_KV` is optional — when it is bound, FCM push subscriptions
 * survive across isolates and deploys. Without it the notification APIs fall
 * back to an in-process store (fine for `next dev`, ephemeral in production).
 */
interface KVNamespaceLike {
  get(key: string, options?: { type: "json" | "text" }): Promise<unknown>;
  put(
    key: string,
    value: string,
    options?: { expirationTtl?: number },
  ): Promise<void>;
  delete(key: string): Promise<void>;
  list(options: { prefix: string; limit?: number; cursor?: string }): Promise<{
    keys: { name: string }[];
    list_complete: boolean;
    cursor?: string;
  }>;
}

interface CloudflareEnv {
  NOTIFICATIONS_KV?: KVNamespaceLike;
}

