import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getAppUser } from "@/lib/auth";
import { can } from "@/lib/roles";
import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata = { title: "Reviews" };

async function Moderation() {
  const user = await getAppUser();
  if (!user || !can(user.role, "moderate_reviews")) notFound();
  return (
    <ComingSoon
      icon="🛡️"
      title="Review moderation"
      when="New reviews from the Home page are already saved as pending and emailed to admins. The approve and reject screen comes next."
      points={["Approve or reject pending reviews", "Approved reviews show on the Home page"]}
    />
  );
}

export default function AdminReviewsPage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Moderation />
    </Suspense>
  );
}
