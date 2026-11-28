import dotenv from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/lib/db/schema";

dotenv.config({ path: ".env.local" });

export const createDb = () => {
  if (!process.env.POSTGRES_URL) {
    throw new Error("POSTGRES_URL environment variable is not set");
  }

  const client = postgres(process.env.POSTGRES_URL, {
    max: 1,
    // Closes the connection if a runtime keeps the client around (Node.js).
    idle_timeout: 20,
    // The schema has no custom or array types, so skip the extra
    // type-lookup query on every new connection.
    fetch_types: false,
  });
  return { client, db: drizzle(client, { schema }) };
};

// Cloudflare Workers can't reuse a socket opened by another request, so a
// module-level pool breaks after the first request. Call this once per
// request (server action or route handler) and reuse the result within it.
export const getDb = () => createDb().db;
