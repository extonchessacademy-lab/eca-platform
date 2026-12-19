/**
 * Submits AWS MediaConvert jobs that turn originals in s3://$S3_BUCKET/chess/... into HLS (1080p + 720p)
 * under s3://$S3_BUCKET/hls/... Skips videos that already have an index.m3u8. Safe to re-run.
 *   npx tsx scripts/transcode-hls.ts [--dry-run] [--prefix chess/beginner/pawn/]
 * Originals outside chess/{track}/{level}/ (e.g. chess/demo/) need a target course and usually a filter:
 *   npx tsx scripts/transcode-hls.ts --prefix chess/demo/ --course beginner/bishop --match traps
 * Needs: AWS_REGION, S3_BUCKET, MEDIACONVERT_ROLE_ARN and AWS credentials (ECA_AWS_* or the default chain).
 */
import "dotenv/config";
import { S3Client, ListObjectsV2Command, HeadObjectCommand } from "@aws-sdk/client-s3";
import { MediaConvertClient, CreateJobCommand, type Output } from "@aws-sdk/client-mediaconvert";
import { hlsKeyFor, hlsKeyForCourse, isLevel, isTrack } from "../src/lib/video";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const prefix = args.includes("--prefix") ? args[args.indexOf("--prefix") + 1] : "chess/";
const flag = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const [courseTrack, courseLevel] = (flag("--course") ?? "").split("/");
if (flag("--course") && (!isTrack(courseTrack) || !isLevel(courseLevel))) throw new Error("--course must be track/level, e.g. beginner/bishop");
const match = flag("--match") ? new RegExp(flag("--match")!, "i") : null;
const region = process.env.AWS_REGION ?? "us-east-1";
const bucket = process.env.S3_BUCKET ?? "ecastore";
const role = process.env.MEDIACONVERT_ROLE_ARN;

const credentials = process.env.ECA_AWS_ACCESS_KEY_ID
  ? { accessKeyId: process.env.ECA_AWS_ACCESS_KEY_ID, secretAccessKey: process.env.ECA_AWS_SECRET_ACCESS_KEY! }
  : undefined;
const s3 = new S3Client({ region, credentials });
const mc = new MediaConvertClient({ region, credentials });

const rendition = (height: number, maxBitrate: number, nameModifier: string): Output => ({
  NameModifier: nameModifier,
  ContainerSettings: { Container: "M3U8" },
  VideoDescription: {
    Height: height,
    ScalingBehavior: "DEFAULT",
    CodecSettings: {
      Codec: "H_264",
      H264Settings: { RateControlMode: "QVBR", QvbrSettings: { QvbrQualityLevel: 7 }, MaxBitrate: maxBitrate, SceneChangeDetect: "TRANSITION_DETECTION" },
    },
  },
  AudioDescriptions: [{ CodecSettings: { Codec: "AAC", AacSettings: { Bitrate: 96000, CodingMode: "CODING_MODE_2_0", SampleRate: 48000 } } }],
});

async function main() {
  if (!role && !dryRun) throw new Error("MEDIACONVERT_ROLE_ARN is not set");
  let token: string | undefined;
  let queued = 0;
  do {
    const page = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token }));
    token = page.NextContinuationToken;
    for (const obj of page.Contents ?? []) {
      if (!obj.Key || !/\.(mp4|mov|m4v)$/i.test(obj.Key)) continue;
      if (match && !match.test(obj.Key)) continue;
      const out = isTrack(courseTrack) && isLevel(courseLevel) ? hlsKeyForCourse(obj.Key, courseTrack, courseLevel) : hlsKeyFor(obj.Key);
      const exists = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: `${out}index.m3u8` })).then(() => true, () => false);
      if (exists) { console.log(`skip  ${obj.Key} (already transcoded)`); continue; }
      console.log(`${dryRun ? "would" : "queue"} ${obj.Key} -> s3://${bucket}/${out}`);
      if (dryRun) continue;
      await mc.send(new CreateJobCommand({
        Role: role,
        Tags: { app: "eca-platform" },
        Settings: {
          Inputs: [{ FileInput: `s3://${bucket}/${obj.Key}`, AudioSelectors: { "Audio Selector 1": { DefaultSelection: "DEFAULT" } } }],
          OutputGroups: [{
            Name: "HLS",
            OutputGroupSettings: {
              Type: "HLS_GROUP_SETTINGS",
              HlsGroupSettings: { Destination: `s3://${bucket}/${out}index`, SegmentLength: 6, MinSegmentLength: 0 },
            },
            Outputs: [rendition(1080, 5_000_000, "_1080p"), rendition(720, 2_500_000, "_720p")],
          }],
        },
      }));
      queued++;
    }
  } while (token);
  console.log(dryRun ? "Dry run done" : `Queued ${queued} MediaConvert job(s)`);
}

main().catch((e) => { console.error(e); process.exit(1); });
