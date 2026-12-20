import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAppUser } from "@/lib/auth";
import { loadQuestMap } from "@/lib/learning";

export const metadata = { title: "Lessons" };

/** "Lessons" in the nav: jump to the student's next lesson, or the quest map when there is none. */
async function NextLesson(): Promise<React.ReactNode> {
  const user = await getAppUser();
  if (!user) redirect("/sign-in");
  const tracks = await loadQuestMap(user.id);
  for (const track of tracks) {
    for (const level of track.levels) {
      const next = level.access && level.lessons.find((l) => l.state === "active");
      if (next) redirect(`/learn/lesson/${next.id}`);
    }
  }
  redirect("/learn");
}

export default function LessonsPage() {
  return (
    <main>
      <Suspense fallback={<p>Finding your next lesson…</p>}>
        <NextLesson />
      </Suspense>
    </main>
  );
}
