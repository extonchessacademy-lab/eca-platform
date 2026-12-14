# ADR 0001: Pilot cost savings

Date: 2026-12-13 · Status: Accepted (Praveen)

## Decision
1. **Video:** serve HLS from the existing private S3 bucket (`ecastore`) through CloudFront signed cookies,
   replacing Cloudflare Stream. Transcode with AWS MediaConvert to 1080p + 720p (QVBR, 6 s segments).
   Cloudflare R2 is dropped; other files use the same bucket under their own prefixes.
2. **Email:** Resend instead of SendGrid. Stripe (receipts, failed payments) and Clerk (verification,
   sign-in) keep sending their own emails; Resend covers only ECA messages (review alerts, parent reports).
3. **Analytics:** PostHog removed until real users arrive.

## Why
Videos are already in S3, so this avoids Stream's per-minute storage and delivery fees; CloudFront
`PriceClass_100` plus caching keeps egress low. Resend's free tier (3k emails/month) covers the pilot.

## Consequences
- Signed cookies need the app and media host on one parent domain (`app.` + `media.extonchessacademy.com`).
  Until the custom domain is set up, video playback works only on that domain, not on `*.vercel.app`.
- One-off MediaConvert cost per video minute; re-runs skip already-transcoded videos.
- No captions from Stream: add WebVTT captions to the HLS output later (MediaConvert or Whisper).
- Resend needs the sending domain verified (DNS records) before it can email parents.
