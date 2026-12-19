/** Pure helpers for scripts/hls-local.ts (unit-tested; no I/O). */

export interface Rendition {
  name: string; // folder under the video's HLS folder
  height: number;
  crf: number;
  maxrateK: number;
}

/** 1080p + 720p, same ladder the MediaConvert script used. Capped CRF keeps files small for chalkboard-style video. */
export const RENDITIONS: Rendition[] = [
  { name: "1080p", height: 1080, crf: 21, maxrateK: 5000 },
  { name: "720p", height: 720, crf: 22, maxrateK: 2500 },
];

export const SEGMENT_SECONDS = 6;

/** "Chess Traps_1 g001.mp4" -> "chess-traps-1-g001" (same rule as hlsKeyFor). */
export function hlsName(fileName: string): string {
  const base = fileName.replace(/^.*[\\/]/, "").replace(/\.[^.]+$/, "");
  const name = base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!name) throw new Error(`Cannot derive a name from ${fileName}`);
  return name;
}

/**
 * ffmpeg arguments for one source -> a VOD HLS folder:
 *   outDir/index.m3u8 (master), outDir/{1080p,720p}/index.m3u8 + seg_000.ts ...
 * Keyframes every SEGMENT_SECONDS so both renditions cut at the same points.
 * Use forward slashes in outDir; ffmpeg accepts them on Windows too.
 */
export function ffmpegArgs(input: string, outDir: string, renditions: Rendition[] = RENDITIONS): string[] {
  const n = renditions.length;
  const split = `[0:v]split=${n}${renditions.map((_, i) => `[v${i}]`).join("")}`;
  const scales = renditions.map((r, i) => `[v${i}]scale=-2:${r.height}[v${i}o]`);
  const args = ["-hide_banner", "-loglevel", "error", "-stats", "-y", "-i", input, "-filter_complex", [split, ...scales].join(";")];
  renditions.forEach((r, i) => {
    args.push(
      "-map", `[v${i}o]`,
      `-c:v:${i}`, "libx264",
      `-crf:v:${i}`, String(r.crf),
      `-maxrate:v:${i}`, `${r.maxrateK}k`,
      `-bufsize:v:${i}`, `${r.maxrateK * 2}k`,
    );
  });
  renditions.forEach(() => args.push("-map", "0:a:0?"));
  args.push(
    "-c:a", "aac", "-b:a", "96k", "-ac", "2", "-ar", "48000",
    "-preset", "veryfast", "-profile:v", "high", "-pix_fmt", "yuv420p",
    "-force_key_frames", `expr:gte(t,n_forced*${SEGMENT_SECONDS})`, "-sc_threshold", "0",
    "-f", "hls", "-hls_time", String(SEGMENT_SECONDS), "-hls_playlist_type", "vod", "-hls_flags", "independent_segments",
    "-hls_segment_filename", `${outDir}/%v/seg_%03d.ts`,
    "-master_pl_name", "index.m3u8",
    "-var_stream_map", renditions.map((r, i) => `v:${i},a:${i},name:${r.name}`).join(" "),
    `${outDir}/%v/index.m3u8`,
  );
  return args;
}

/** Same, for sources with no audio track. */
export function ffmpegArgsNoAudio(input: string, outDir: string, renditions: Rendition[] = RENDITIONS): string[] {
  const args = ffmpegArgs(input, outDir, renditions).filter((a, i, all) => !(a === "-map" && all[i + 1] === "0:a:0?") && a !== "0:a:0?");
  const vsm = args.indexOf("-var_stream_map");
  args[vsm + 1] = renditions.map((r, i) => `v:${i},name:${r.name}`).join(" ");
  for (const flag of ["-c:a", "-b:a", "-ac", "-ar"]) {
    const at = args.indexOf(flag);
    if (at >= 0) args.splice(at, 2);
  }
  return args;
}

export function contentType(file: string): string {
  if (file.endsWith(".m3u8")) return "application/vnd.apple.mpegurl";
  if (file.endsWith(".ts")) return "video/mp2t";
  return "application/octet-stream";
}

/** Playlists change if re-encoded; segments never do (new encode = new names are overwritten together). */
export function cacheControl(file: string): string {
  return file.endsWith(".m3u8") ? "public, max-age=300" : "public, max-age=31536000, immutable";
}
