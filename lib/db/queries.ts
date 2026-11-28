"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { getDb } from "./drizzle";
import { users, User, NewUser, pullRequests, PullRequest } from "./schema";

export const updateUserSubscription = async (
  clerkId: string,
  subscriptionData: {
    stripeSubscriptionId: string | null;
    stripeProductId: string | null;
    planName: string | null;
    subscriptionStatus: string;
  },
) => {
  await getDb()
    .update(users)
    .set({
      ...subscriptionData,
      updatedAt: new Date(),
    })
    .where(eq(users.clerkId, clerkId));
};

const createUser = async (
  db: ReturnType<typeof getDb>,
  clerkId: string,
): Promise<User> => {
  const clerkUser = await clerkClient.users.getUser(clerkId);
  const newUser: NewUser = {
    clerkId,
    role: "member",
    name:
      clerkUser.firstName && clerkUser.lastName
        ? `${clerkUser.firstName} ${clerkUser.lastName}`
        : clerkUser.username || "",
  };

  const [createdUser] = await db.insert(users).values(newUser).returning();
  return createdUser;
};

export const getUserByClerkId = async (clerkId: string): Promise<User> => {
  const db = getDb();
  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId))
    .limit(1);

  if (existingUser) {
    return existingUser;
  }

  return createUser(db, clerkId);
};

export const getPullRequests = async (): Promise<PullRequest[]> => {
  const { userId } = auth();
  if (!userId) {
    throw new Error("User not authenticated");
  }

  const user = await getUserByClerkId(userId);
  return getDb()
    .select()
    .from(pullRequests)
    .where(eq(pullRequests.userId, user.id));
};
