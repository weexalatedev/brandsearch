import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * OpenNext → Cloudflare configuration.
 *
 * Default setup: the worker serves the app with no incremental cache. If you
 * want ISR/`revalidate` fetch caching, bind a KV namespace (e.g.
 * NEXT_INC_CACHE_KV) and switch to `defineCloudflareConfig({
 *   incrementalCache: kvIncrementalCache,
 * })` — see https://opennext.js.org/cloudflare/caching
 */
export default defineCloudflareConfig();
