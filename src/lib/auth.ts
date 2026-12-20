import "server-only";
import { cache } from "react";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "./db";

export const authConfigured = () =>
  Boolean(process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

/**
 * Data access layer: the signed-in app user, created on first sight from Clerk.
 * Lazy sync means no Clerk webhook is needed for week 2. Returns null when signed out.
 * Cached per request: the app shell (sidebar, top bar) and the page all ask for it.
 */
export const getAppUser = cache(async function getAppUser() {
  if (!authConfigured()) return null;
  const { userId: clerkId } = await auth();
  if (!clerkId) return null;
  const existing = await db().user.findUnique({ where: { clerkId } });
  if (existing) return existing;
  const cu = await currentUser();
  const email = cu?.primaryEmailAddress?.emailAddress ?? null;
  const displayName = [cu?.firstName, cu?.lastName].filter(Boolean).join(" ") || cu?.username || "Student";
  return db().user.upsert({
    where: { clerkId },
    update: {},
    create: { clerkId, email, displayName },
  });
});
