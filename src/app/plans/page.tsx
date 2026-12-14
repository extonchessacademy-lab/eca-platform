import { PLANS, type PlanDef } from "@/lib/plans";
import { SUBSCRIPTION_POLICY, TERM_POLICY } from "@/lib/policies";

export const metadata = { title: "Plans" };

const usd = (cents: number) => `$${(cents / 100).toFixed(0)}`;
const per: Record<PlanDef["interval"], string> = { MONTH: "/ month", HALF_YEAR: "/ 6 months", YEAR: "/ year", TERM: "/ term" };

function PlanCard({ plan, policy }: { plan: PlanDef; policy: string[] }) {
  const ackId = `ack-${plan.code}`;
  return (
    <form action="/api/checkout" method="post" className="flex flex-col gap-4 rounded-2xl border border-current/20 p-6">
      <input type="hidden" name="plan" value={plan.code} />
      <h3 className="font-display text-xl font-bold">{plan.name}</h3>
      <p>
        <span className="text-3xl font-extrabold">{usd(plan.priceCents)}</span> <span className="opacity-75">{per[plan.interval]}</span>
      </p>
      {plan.aiReviewsPerMonth > 0 && <p className="text-sm">{plan.aiReviewsPerMonth} AI game reviews a month</p>}
      <ul className="list-disc pl-5 text-sm opacity-80">
        {policy.map((p) => <li key={p}>{p}</li>)}
      </ul>
      <label htmlFor={ackId} className="flex items-start gap-2 text-sm">
        <input id={ackId} name="policyAck" type="checkbox" required className="mt-1" />
        <span>I have read and accept these policies.</span>
      </label>
      <button type="submit" className="mt-auto rounded-full bg-foreground px-6 py-3 font-semibold text-background">
        {plan.interval === "TERM" ? "Register for term" : "Subscribe"}
      </button>
    </form>
  );
}

export default function PlansPage() {
  const library = [PLANS.monthly, PLANS.half_yearly, PLANS.annual];
  const terms = [PLANS.group_term, PLANS.one_on_one_term];
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-12">
      <h1 className="font-display text-4xl font-extrabold">Plans</h1>
      <section aria-labelledby="library" className="flex flex-col gap-4">
        <h2 id="library" className="font-display text-2xl font-bold">Self-paced library</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {library.map((p) => <PlanCard key={p.code} plan={p} policy={SUBSCRIPTION_POLICY} />)}
        </div>
      </section>
      <section aria-labelledby="terms" className="flex flex-col gap-4">
        <h2 id="terms" className="font-display text-2xl font-bold">Live coaching terms</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {terms.map((p) => <PlanCard key={p.code} plan={p} policy={TERM_POLICY} />)}
        </div>
      </section>
      <p className="text-xs opacity-75">Test mode: use card 4242 4242 4242 4242, any future date and CVC.</p>
    </main>
  );
}
