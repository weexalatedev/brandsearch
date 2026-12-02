/**
 * Minimal structural type for a Cloudflare Workers KV namespace.
 *
 * Declared here (instead of @cloudflare/workers-types) so the app compiles
 * with zero extra dependencies and works identically under `next dev`.
 */
export interface KVNamespaceLike {
  get(key: string, options?: { type: "json" | "text" }): Promise<unknown>;
  put(
    key: string,
    value: string,
    options?: { expirationTtl?: number },
  ): Promise<void>;
  delete(key: string): Promise<void>;
  list(options: {
    prefix: string;
    limit?: number;
    cursor?: string;
  }): Promise<{
    keys: { name: string }[];
    list_complete: boolean;
    cursor?: string;
  }>;
}
