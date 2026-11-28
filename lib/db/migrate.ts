import path from "path";
import dotenv from "dotenv";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { createDb } from "@/lib/db/drizzle";

dotenv.config({ path: ".env.local" });

const { client, db } = createDb();

const main = async () => {
  await migrate(db, {
    migrationsFolder: path.join(process.cwd(), "/lib/db/migrations"),
  });
  console.log(`Migrations complete`);
  await client.end();
};

main();
