import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";

export const metadata = { title: "Create account" };

export default function SignUpPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return <main className="p-8">Sign-up is not configured.</main>;
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-12">
      <Suspense fallback={<p>Loading…</p>}>
        <SignUp />
      </Suspense>
    </main>
  );
}
