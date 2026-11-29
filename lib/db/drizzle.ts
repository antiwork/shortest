import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "@/lib/db/schema";

// The database is the Cloudflare D1 binding `DB` (see wrangler.jsonc). The
// binding is only available inside a request, so call this from a server
// action or route handler rather than at module scope.
export const getDb = () => drizzle(getCloudflareContext().env.DB, { schema });
