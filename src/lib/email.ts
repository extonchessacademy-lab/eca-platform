import "server-only";
import { Resend } from "resend";

/**
 * Transactional email via Resend (free tier: 3k/month). Stripe sends receipts and Clerk sends
 * sign-in/verification emails, so this is only for ECA's own messages (review alerts, parent reports).
 */
let client: Resend | null = null;

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export async function sendEmail(msg: { to: string | string[]; subject: string; text: string; html?: string; replyTo?: string }) {
  if (!emailConfigured()) {
    console.warn(`[email] skipped (Resend not configured): ${msg.subject}`);
    return { sent: false as const };
  }
  client ??= new Resend(process.env.RESEND_API_KEY);
  const { error } = await client.emails.send({ from: process.env.EMAIL_FROM!, ...msg });
  if (error) throw new Error(`Resend: ${error.message}`);
  return { sent: true as const };
}
