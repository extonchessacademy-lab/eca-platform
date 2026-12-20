import Link from "next/link";

export const metadata = { title: "Payment received" };

/** Entitlements are granted by the webhook, not by this page. */
export default function SuccessPage() {
  return (
    <main className="card mx-auto mt-6 flex w-full max-w-xl flex-col gap-4 p-8 text-center">
      <h1 className="font-display text-3xl font-extrabold">Thank you!</h1>
      <p>Your payment went through. Access appears within a few seconds.</p>
      <Link href="/learn" className="btn btn-gold mx-auto">Go to Learn</Link>
    </main>
  );
}
