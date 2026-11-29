// Bindings declared in wrangler.jsonc, read with getCloudflareContext().env.
//
// DB is typed as whatever drizzle's D1 driver accepts rather than as
// D1Database from @cloudflare/workers-types: that package's global
// declarations (e.g. `Buffer: any`) override Node's types for the whole app.
interface CloudflareEnv {
  DB: Parameters<typeof import("drizzle-orm/d1").drizzle>[0];
}
