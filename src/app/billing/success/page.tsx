import Link from "next/link";

export const metadata = { title: "Payment received" };

/** Entitlements are granted by the webhook, not by this page. */
export default function SuccessPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 px-6 py-16 text-center">
      <h1 className="font-display text-3xl font-extrabold">Thank you!</h1>
      <p>Your payment went through. Access appears within a few seconds.</p>
      <Link href="/learn" className="mx-auto rounded-full bg-foreground px-6 py-3 font-semibold text-background">Go to Learn</Link>
    </main>
  );
}
