import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata = { title: "AI Game Coach" };

export default function AnalyzerPage() {
  return (
    <ComingSoon
      icon="🤖"
      title="AI Game Coach"
      when="Arriving in the next build step. Paste a tournament game and get friendly, move-by-move coaching."
      points={[
        "Paste PGN or enter moves, plus time control and what felt tricky",
        "Turning points, blunders and missed tactics, checked by a chess engine",
        "Kid-friendly takeaways with 2–3 practice drills and linked lessons",
        "Saved to your profile so parents and coaches can see it",
      ]}
    />
  );
}
