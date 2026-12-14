import { createHash } from "node:crypto";
import { reviewSubmissionSchema } from "@/lib/validation";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";

/** Public review submission. Saved as PENDING; admins approve before it shows. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = reviewSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "invalid_review", issues: parsed.error.issues.map((i) => i.path.join(".")) }, { status: 422 });
  }
  if (!process.env.DATABASE_URL) {
    return Response.json({ error: "storage_unavailable" }, { status: 503 });
  }
  const { rating, name, role, email, text, consent } = parsed.data;
  const review = { rating, name, role, email, text, consent };
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const ipHash = createHash("sha256").update(ip).digest("hex").slice(0, 32);
  const saved = await db().review.create({ data: { ...review, ipHash }, select: { id: true, status: true } });
  const admins = process.env.ADMIN_ALERT_EMAIL;
  if (admins) {
    // Best effort: a failed alert must not lose the review.
    await sendEmail({
      to: admins.split(",").map((a) => a.trim()),
      subject: `New ${rating}-star review waiting for approval`,
      text: `${name} (${role}) left a ${rating}-star review. Approve or reject it in Admin > Reviews.`,
    }).catch((e) => console.error("[email] review alert failed", e));
  }
  return Response.json(saved, { status: 201 });
}
