import { getSignedCookies } from "@aws-sdk/cloudfront-signer";
import { getAppUser, authConfigured } from "@/lib/auth";
import { db } from "@/lib/db";
import { hasAccess } from "@/lib/entitlements";
import { COOKIE_TTL_SECONDS, cookiePolicy, hlsCoursePath, isLevel, isTrack, videoConfig } from "@/lib/video";

/**
 * Issues CloudFront signed cookies for one course's HLS folder, after an entitlement check.
 * POST /api/video/session  { track: "beginner", level: "pawn" }
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { track?: unknown; level?: unknown } | null;
  const track = body?.track;
  const level = body?.level;
  if (!isTrack(track) || !isLevel(level)) return Response.json({ error: "invalid_course" }, { status: 422 });

  const cfg = videoConfig();
  if (!cfg || !authConfigured() || !process.env.DATABASE_URL) {
    return Response.json({ error: "video_unavailable" }, { status: 503 });
  }
  const user = await getAppUser();
  if (!user) return Response.json({ error: "sign_in_required" }, { status: 401 });

  const course = await db().course.findFirst({ where: { slug: level, path: { slug: track } }, select: { id: true } });
  if (!course) return Response.json({ error: "course_not_found" }, { status: 404 });
  const entitlements = await db().entitlement.findMany({ where: { userId: user.id } });
  if (!hasAccess(entitlements, { kind: "course", courseId: course.id })) {
    return Response.json({ error: "no_access" }, { status: 403 });
  }

  const expiresAt = new Date(Date.now() + COOKIE_TTL_SECONDS * 1000);
  const signed = getSignedCookies({
    keyPairId: cfg.keyPairId,
    privateKey: cfg.privateKey,
    policy: cookiePolicy(cfg.domain, track, level, expiresAt),
  });
  const path = hlsCoursePath(track, level);
  const headers = new Headers({ "Cache-Control": "no-store" });
  for (const [name, value] of Object.entries(signed)) {
    if (value === undefined) continue;
    headers.append(
      "Set-Cookie",
      `${name}=${value}; Domain=${cfg.cookieDomain}; Path=${path}; Max-Age=${COOKIE_TTL_SECONDS}; Secure; HttpOnly; SameSite=Lax`,
    );
  }
  return Response.json({ baseUrl: `https://${cfg.domain}${path}`, expiresAt: expiresAt.toISOString() }, { headers });
}
