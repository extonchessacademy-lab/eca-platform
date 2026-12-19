/**
 * Video delivery: HLS in the private S3 bucket (ecastore), served by CloudFront with signed cookies.
 *   originals: s3://ecastore/chess/{track}/{level}/{name}.mp4   (uploaded by ECA)
 *   HLS:       s3://ecastore/hls/{track}/{level}/{name}/index.m3u8 (720p + 1080p, from scripts/transcode-hls.ts)
 * Cookies are scoped to one course's HLS folder and expire quickly, so access follows entitlements.
 */
export const TRACKS = ["beginner", "intermediate", "advanced"] as const;
export const LEVELS = ["pawn", "knight", "bishop", "rook", "queen", "king"] as const;
export type Track = (typeof TRACKS)[number];
export type Level = (typeof LEVELS)[number];

export const COOKIE_TTL_SECONDS = 2 * 60 * 60;

export const isTrack = (v: unknown): v is Track => TRACKS.includes(v as Track);
export const isLevel = (v: unknown): v is Level => LEVELS.includes(v as Level);

/** URL path (no host) of a course's HLS folder, with trailing slash. */
export const hlsCoursePath = (track: Track, level: Level) => `/hls/${track}/${level}/`;

/** S3 key prefix for HLS output of one original video. */
export function hlsKeyFor(originalKey: string): string {
  const m = /^chess\/([a-z]+)\/([a-z]+)\/([^/]+)\.(mp4|mov|m4v)$/i.exec(originalKey);
  if (!m || !isTrack(m[1]) || !isLevel(m[2])) throw new Error(`Unexpected original key: ${originalKey}`);
  const name = m[3].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `hls/${m[1]}/${m[2]}/${name}/`;
}

/**
 * HLS folder for an original stored outside the curriculum layout (e.g. chess/demo/x.mp4),
 * placed in a chosen course so its signed cookies cover it.
 */
export function hlsKeyForCourse(originalKey: string, track: Track, level: Level): string {
  const m = /^chess\/(?:[^/]+\/)*([^/]+)\.(mp4|mov|m4v)$/i.exec(originalKey);
  if (!m) throw new Error(`Unexpected original key: ${originalKey}`);
  const name = m[1].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `hls/${track}/${level}/${name}/`;
}

/** CloudFront custom policy: wildcard on one course folder, hard expiry. */
export function cookiePolicy(domain: string, track: Track, level: Level, expiresAt: Date): string {
  return JSON.stringify({
    Statement: [
      {
        Resource: `https://${domain}${hlsCoursePath(track, level)}*`,
        Condition: { DateLessThan: { "AWS:EpochTime": Math.floor(expiresAt.getTime() / 1000) } },
      },
    ],
  });
}

/** Accepts a PEM or a base64-encoded PEM (easier to paste into env var UIs). */
export function decodePrivateKey(raw: string): string {
  const v = raw.trim();
  if (v.startsWith("-----BEGIN")) return v.replace(/\\n/g, "\n");
  return Buffer.from(v, "base64").toString("utf8");
}

export interface VideoConfig {
  domain: string; // e.g. media.extonchessacademy.com
  cookieDomain: string; // e.g. .extonchessacademy.com (must cover the app and the media host)
  keyPairId: string;
  privateKey: string;
}

export function videoConfig(env: NodeJS.ProcessEnv = process.env): VideoConfig | null {
  const { CLOUDFRONT_DOMAIN, CLOUDFRONT_COOKIE_DOMAIN, CLOUDFRONT_KEY_PAIR_ID, CLOUDFRONT_PRIVATE_KEY } = env;
  if (!CLOUDFRONT_DOMAIN || !CLOUDFRONT_COOKIE_DOMAIN || !CLOUDFRONT_KEY_PAIR_ID || !CLOUDFRONT_PRIVATE_KEY) return null;
  return {
    domain: CLOUDFRONT_DOMAIN,
    cookieDomain: CLOUDFRONT_COOKIE_DOMAIN,
    keyPairId: CLOUDFRONT_KEY_PAIR_ID,
    privateKey: decodePrivateKey(CLOUDFRONT_PRIVATE_KEY),
  };
}
