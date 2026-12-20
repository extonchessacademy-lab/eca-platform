import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";

const isProtected = createRouteMatcher(["/learn(.*)", "/lessons(.*)", "/parent(.*)", "/coach(.*)", "/admin(.*)", "/api/private(.*)"]);
const authConfigured = Boolean(process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const withClerk = clerkMiddleware(async (auth, req) => {
  if (isProtected(req)) await auth.protect();
});

/** Without Clerk keys (local dev, CI), protected areas are closed rather than open. */
export default function proxy(req: NextRequest, ev: Parameters<typeof withClerk>[1]) {
  if (authConfigured) return withClerk(req, ev);
  if (isProtected(req)) return new NextResponse("Auth not configured", { status: 503 });
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)", "/(api|trpc)(.*)"],
};
