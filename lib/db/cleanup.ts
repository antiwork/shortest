import dotenv from "dotenv";
import { sql } from "drizzle-orm";
import { createDb } from "@/lib/db/drizzle";

dotenv.config({ path: ".env.local" });

const { client, db } = createDb();

const cleanup = async () => {
  try {
    console.log("Dropping all tables...");
    await db.execute(sql`
      DROP TABLE IF EXISTS "pull_requests" CASCADE;
      DROP TABLE IF EXISTS "repos" CASCADE;
      DROP TABLE IF EXISTS "users" CASCADE;
    `);
    console.log("All tables dropped successfully");
  } catch (error) {
    console.error("Error dropping tables:", error);
  } finally {
    await client.end();
  }
};

cleanup();
