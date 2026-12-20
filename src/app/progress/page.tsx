import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata = { title: "Parent & Coach" };

export default function ProgressPage() {
  return (
    <ComingSoon
      icon="📊"
      title="Parent & Coach dashboard"
      when="Coming after the AI Game Coach."
      points={[
        "Mastery by track, time spent and study streaks",
        "Recent tournament game reviews",
        "Coach notes and assignments",
        "Term status and subscription renewal date",
      ]}
    />
  );
}
