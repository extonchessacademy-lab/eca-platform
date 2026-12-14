# Exton Chess Academy Platform

Gamified chess learning for students 6–16 years (and adult learners): video and interactive lessons, puzzles,
AI game review, family accounts, and Stripe memberships.

Spec: ECA Platform Architecture Spec (Claude Doc). Stack: Next.js 16 · TypeScript · Tailwind · Prisma/Neon Postgres ·
Clerk · Stripe · S3 + CloudFront (HLS, signed cookies) · Upstash Redis · Sentry · Resend · Inngest · Terraform.
PostHog is deferred until real users arrive. See `docs/adr/0001-cost-savings.md`.

## Getting started

```bash
cp .env.example .env.local   # fill in dev/test values (never commit them)
npm install                  # also generates the Prisma client
npm run db:migrate           # needs DATABASE_URL
npm run db:seed              # 3 tracks × 6 levels, 5 plans
npm run dev
```

Without Clerk keys the public site runs and protected areas (`/learn`, `/parent`, `/coach`, `/admin`) return 503.

## Tests

| Command | What |
|---|---|
| `npm test` | Vitest unit tests (entitlements, AI caps, roles, XP, move validation, critical moments) |
| `npm run test:e2e` | Playwright on desktop, iPad and phone, incl. axe accessibility (set `PW_CHANNEL=chrome` to use local Chrome) |
| `npm run test:api` | Karate API features in `karate/` (needs the app running; `-DbaseUrl=` to target another env) |
| `npm run typecheck` | Route typegen + `tsc` |

CI (`.github/workflows/ci.yml`) runs lint, types, unit tests and build, then Playwright and Karate against the built app.

## Layout

```
src/app          routes (App Router); src/proxy.ts = auth gate (Next 16 "proxy", formerly middleware)
src/lib          domain logic: plans, ai-caps, entitlements, roles, xp, chess/*
prisma           schema, seed
tests/unit       Vitest      tests/e2e   Playwright      karate/   Karate API tests
infra/terraform  IaC: S3 + CloudFront + MediaConvert role, Vercel, Neon
```

## Rules worth knowing

- AI game reviews are capped per plan (8 / 20 / 30 a month). Never unlimited; enforced server-side.
- Only critical moments (FEN + moves, no personal data) are sent to the LLM.
- Reviews are stored as PENDING and shown only after admin approval; admins get a Resend alert.
- Videos: originals in `s3://ecastore/chess/{track}/{level}/`, HLS (720p/1080p) in `hls/...` via `npm run video:transcode`. `/api/video/session` checks entitlements, then sets CloudFront cookies for that course folder only (2 h).
- XP changes only through the `XpEvent` ledger.
