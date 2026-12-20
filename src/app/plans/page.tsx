import { PLANS } from "@/lib/plans";
import { SUBSCRIPTION_POLICY, TERM_POLICY } from "@/lib/policies";
import { PlanPicker } from "@/components/plans/plan-picker";

export const metadata = { title: "Plans" };

export default function PlansPage() {
  return (
    <main>
      <PlanPicker
        library={[PLANS.monthly, PLANS.half_yearly, PLANS.annual]}
        terms={[PLANS.group_term, PLANS.one_on_one_term]}
        subscriptionPolicy={SUBSCRIPTION_POLICY}
        termPolicy={TERM_POLICY}
      />
    </main>
  );
}
