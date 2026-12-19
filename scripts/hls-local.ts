/**
 * Free alternative to MediaConvert: encodes local videos to HLS (1080p + 720p) with ffmpeg on this
 * machine, then uploads to s3://$S3_BUCKET/hls/{track}/{level}/{name}/ where the lesson player expects it.
 *
 *   npm run video:local -- --src "C:\path\to\videos" --course beginner/bishop [--match traps] [--dry-run] [--force] [--keep]
 *
 * Needs ffmpeg on PATH (or FFMPEG=path), AWS credentials (AWS_PROFILE=eca or ECA_AWS_*) with s3:PutObject on hls/*.
 * Skips videos whose index.m3u8 is already in S3 unless --force. Work files go to .hls-work/ (git-ignored) and are
 * deleted after upload unless --keep.
 */
import "dotenv/config";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, statSync, mkdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { isLevel, isTrack } from "../src/lib/video";
import { cacheControl, contentType, ffmpegArgs, ffmpegArgsNoAudio, hlsName } from "./lib/hls";

const args = process.argv.slice(2);
const flag = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const keep = args.includes("--keep");
const src = flag("--src");
const [track, level] = (flag("--course") ?? "").split("/");
const match = flag("--match") ? new RegExp(flag("--match")!, "i") : null;
const ffmpeg = process.env.FFMPEG ?? "ffmpeg";
const bucket = process.env.S3_BUCKET ?? "ecastore";
const region = process.env.AWS_REGION ?? "us-east-1";
const credentials = process.env.ECA_AWS_ACCESS_KEY_ID
  ? { accessKeyId: process.env.ECA_AWS_ACCESS_KEY_ID, secretAccessKey: process.env.ECA_AWS_SECRET_ACCESS_KEY! }
  : undefined;
const s3 = new S3Client({ region, credentials });

function sources(path: string): string[] {
  if (statSync(path).isFile()) return [path];
  return readdirSync(path)
    .filter((f) => /\.(mp4|mov|m4v|mkv)$/i.test(f))
    .sort()
    .map((f) => join(path, f));
}

function hasAudio(file: string): boolean {
  const probe = spawnSync(process.env.FFPROBE ?? "ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", file], { encoding: "utf8" });
  if (probe.error) return true; // no ffprobe: assume audio, ffmpeg's optional map still copes
  return probe.stdout.trim().length > 0;
}

function run(cmd: string, argv: string[]): Promise<void> {
  return new Promise((ok, fail) => {
    const p = spawn(cmd, argv, { stdio: ["ignore", "inherit", "inherit"] });
    p.on("error", fail);
    p.on("close", (code) => (code === 0 ? ok() : fail(new Error(`${cmd} exited with ${code}`))));
  });
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

async function exists(key: string) {
  return s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key })).then(() => true, () => false);
}

async function main() {
  if (!src || !existsSync(src)) throw new Error("--src must be a video file or a folder of videos");
  if (!isTrack(track) || !isLevel(level)) throw new Error("--course must be track/level, e.g. beginner/bishop");
  const files = sources(src).filter((f) => !match || match.test(f));
  if (files.length === 0) throw new Error("No matching videos");
  if (!dryRun && spawnSync(ffmpeg, ["-version"]).error) throw new Error(`ffmpeg not found (${ffmpeg}). Install it or set FFMPEG.`);

  let done = 0;
  for (const file of files) {
    const prefix = `hls/${track}/${level}/${hlsName(file)}/`;
    if (!force && (await exists(`${prefix}index.m3u8`))) {
      console.log(`skip  ${file} (s3://${bucket}/${prefix} exists)`);
      continue;
    }
    console.log(`${dryRun ? "would encode" : "encode"} ${file} -> s3://${bucket}/${prefix}`);
    if (dryRun) continue;

    const work = resolve(".hls-work", track, level, hlsName(file));
    rmSync(work, { recursive: true, force: true });
    mkdirSync(work, { recursive: true });
    const out = work.split(sep).join("/");
    await run(ffmpeg, hasAudio(file) ? ffmpegArgs(file, out) : ffmpegArgsNoAudio(file, out));

    // Variant playlists and segments first, master last, so players never see a master with missing parts.
    const master = join(work, "index.m3u8");
    const all = [...walk(work).filter((p) => p !== master), master];
    for (const p of all) {
      const key = prefix + relative(work, p).split(sep).join("/");
      await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: readFileSync(p), ContentType: contentType(p), CacheControl: cacheControl(p) }));
    }
    console.log(`  uploaded ${all.length} files`);
    if (!keep) rmSync(work, { recursive: true, force: true });
    done++;
  }
  console.log(dryRun ? "Dry run done" : `Encoded and uploaded ${done} video(s)`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
