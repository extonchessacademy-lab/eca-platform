import Link from "next/link";
import { Suspense } from "react";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";

const clerkOn = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export function SiteHeader() {
  return (
    <header className="border-b border-current/10">
      <nav aria-label="Main" className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-3">
        <Link href="/" className="font-display text-lg font-extrabold">ECA</Link>
        <div className="flex items-center gap-4 text-sm font-semibold">
          <Link href="/plans">Plans</Link>
          <Link href="/learn">Learn</Link>
          {clerkOn && (
            <Suspense fallback={<span className="inline-block w-16" />}>
              <Show when="signed-out">
                <SignInButton mode="redirect">
                  <button type="button" className="rounded-full border border-current px-4 py-1.5">Sign in</button>
                </SignInButton>
              </Show>
              <Show when="signed-in">
                <UserButton />
              </Show>
            </Suspense>
          )}
        </div>
      </nav>
    </header>
  );
}
