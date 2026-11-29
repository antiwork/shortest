import { sql } from "drizzle-orm";
import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

// Cloudflare D1 (SQLite). Timestamps are stored as Unix epoch milliseconds
// and read back as Date objects.
const timestamp = (name: string) => integer(name, { mode: "timestamp_ms" });
const now = sql`(cast(unixepoch('subsec') * 1000 as integer))`;

export const users = sqliteTable(
  "users",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    clerkId: text("clerk_id", { length: 255 }).notNull(),
    stripeCustomerId: text("stripe_customer_id", { length: 255 }),
    stripeSubscriptionId: text("stripe_subscription_id", { length: 255 }),
    stripeProductId: text("stripe_product_id", { length: 255 }),
    planName: text("plan_name", { length: 100 }),
    subscriptionStatus: text("subscription_status", { length: 20 }),
    name: text("name", { length: 100 }),
    role: text("role", { length: 20 }).notNull().default("member"),
    createdAt: timestamp("created_at").notNull().default(now),
    updatedAt: timestamp("updated_at").notNull().default(now),
    deletedAt: timestamp("deleted_at"),
  },
  (users) => ({
    uniqueClerkId: uniqueIndex("unique_clerk_id").on(users.clerkId),
  }),
);

export const pullRequests = sqliteTable(
  "pull_requests",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id").notNull(),
    githubId: integer("github_id").notNull(),
    number: integer("number").notNull(),
    title: text("title", { length: 255 }).notNull(),
    state: text("state", { length: 20 }).notNull(),
    createdAt: timestamp("created_at").notNull().default(now),
    updatedAt: timestamp("updated_at").notNull().default(now),
    owner: text("owner", { length: 255 }).notNull(),
    repo: text("repo", { length: 255 }).notNull(),
  },
  (table) => ({
    userGithubIdIdx: uniqueIndex("user_github_id_idx").on(
      table.userId,
      table.githubId,
    ),
  }),
);

// Not read by the app any more. Kept so the existing rows carried over from
// Postgres stay in the database.
export const repositoryConfigs = sqliteTable(
  "repository_configs",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id").notNull(),
    owner: text("owner", { length: 255 }).notNull(),
    repo: text("repo", { length: 255 }).notNull(),
    enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
    createdAt: timestamp("created_at").notNull().default(now),
    updatedAt: timestamp("updated_at").notNull().default(now),
  },
  (table) => ({
    userRepoIdx: uniqueIndex("user_repo_idx").on(
      table.userId,
      table.owner,
      table.repo,
    ),
  }),
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type PullRequest = typeof pullRequests.$inferSelect;
export type NewPullRequest = typeof pullRequests.$inferInsert;

export interface ExtendedPullRequest extends PullRequest {
  repository: {
    owner: string;
    repo: string;
  };
}
