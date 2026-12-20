import { registrationSchema } from "@/lib/validation";
import { emailConfigured, sendEmail } from "@/lib/email";

/** Home page registration form. Emails the inquiry to ECA (ADMIN_ALERT_EMAIL) with reply-to set to the parent. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "invalid_registration", issues: parsed.error.issues.map((i) => i.path.join(".")) }, { status: 422 });
  }
  const to = process.env.ADMIN_ALERT_EMAIL;
  if (!to || !emailConfigured()) return Response.json({ error: "email_unavailable" }, { status: 503 });

  const r = parsed.data;
  const lines = [
    `Parent: ${r.parentName} <${r.email}>`,
    `Child: ${r.childName}, age ${r.childAge}`,
    `Experience: ${r.experience}`,
    `Interested in: ${r.interest}`,
    `Location: ${r.location || "-"}`,
    `Rating: ${r.rating || "-"}`,
    "",
    "Goals and weekly time:",
    r.goals || "-",
  ];
  try {
    await sendEmail({
      to: to.split(",").map((a) => a.trim()),
      replyTo: r.email,
      subject: `Registration: ${r.childName} (${r.childAge}) · ${r.interest}`,
      text: lines.join("\n"),
    });
  } catch (e) {
    console.error("[email] registration failed", e);
    return Response.json({ error: "email_failed" }, { status: 502 });
  }
  return Response.json({ ok: true }, { status: 201 });
}
