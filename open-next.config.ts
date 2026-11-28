import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Every page and API route is dynamic. The only prerendered outputs are
// /icon and /_not-found, which are served read-only from the static assets.
// There is no ISR or revalidation, so no R2/KV cache is needed.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
