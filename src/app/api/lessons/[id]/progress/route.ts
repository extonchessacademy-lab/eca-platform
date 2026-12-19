import { authConfigured, getAppUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { completeIfDone, lessonForUser, recordActivity, refreshBadges } from "@/lib/learning";
import { videoProgressSchema } from "@/lib/validation";

/**
 * Lesson player heartbeat (every ~10s while playing, on pause, and via sendBeacon on tab hide).
 * POST /api/lessons/:id/progress  { positionSec, durationSec? }
 * Saves the resume point, keeps the highest % watched, updates the streak, and completes the lesson when done.
 */
export async function POST(req: Request, ctx: RouteContext<"/api/lessons/[id]/progress">) {
  const { id } = await ctx.params;
  const parsed = videoProgressSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid_progress" }, { status: 422 });
  if (!authConfigured() || !process.env.DATABASE_URL) return Response.json({ error: "unavailable" }, { status: 503 });
  const user = await getAppUser();
  if (!user) return Response.json({ error: "sign_in_required" }, { status: 401 });
  const lesson = await lessonForUser(user.id, id);
  if (!lesson?.video) return Response.json({ error: "lesson_not_found" }, { status: 404 });

  const duration = lesson.video.durationSec ?? parsed.data.durationSec;
  const position = Math.round(duration ? Math.min(parsed.data.positionSec, duration) : parsed.data.positionSec);
  const percent = duration ? Math.min(100, Math.round((position / duration) * 100)) : 0;

  const existing = await db().lessonProgress.findUnique({ where: { userId_lessonId: { userId: user.id, lessonId: id } } });
  await db().lessonProgress.upsert({
    where: { userId_lessonId: { userId: user.id, lessonId: id } },
    update: { videoPositionSec: position, percentWatched: Math.max(existing?.percentWatched ?? 0, percent) },
    create: { userId: user.id, lessonId: id, videoPositionSec: position, percentWatched: percent },
  });
  if (!lesson.video.durationSec && parsed.data.durationSec) {
    // First real duration we see; later reports can't move it.
    await db().video.updateMany({ where: { id: lesson.video.id, durationSec: null }, data: { durationSec: Math.round(parsed.data.durationSec) } });
  }
  await recordActivity(user.id);
  const completed = await completeIfDone(user.id, lesson);
  const badges = completed ? await refreshBadges(user.id) : [];
  return Response.json({ positionSec: position, percentWatched: Math.max(existing?.percentWatched ?? 0, percent), completed, badges });
}
