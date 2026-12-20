# Runbook: add a lesson video

How to get a new video onto the site. You encode it on your own PC (free, no MediaConvert), upload the streaming files to S3, then add a lesson that points at it.

**Time:** about 1 minute of encoding per minute of video, plus the upload.
**Needs:** Windows PowerShell, this repo, Node 22, ffmpeg (`winget install --id Gyan.FFmpeg -e`), and the AWS CLI profile `eca` (IAM user `eca-ops`, which may `s3:PutObject` under `ecastore/chess/*` and `ecastore/hls/*`).

## 1. Open a terminal in the repo

```powershell
cd C:\Users\prave\code\AI\chess\eca-platform
git pull
npm ci          # only when package-lock.json changed
$env:AWS_PROFILE = "eca"
```

### Norton (or any antivirus that scans HTTPS)

Norton swaps in its own certificate, so Node, git and the AWS CLI fail with `CERTIFICATE_VERIFY_FAILED` or `unable to get local issuer certificate`. Export the Windows trusted roots once, then point the tools at that file **for this terminal only**:

```powershell
$pem = "$HOME\windows-roots.pem"
if (-not (Test-Path $pem)) {
  Get-ChildItem Cert:\LocalMachine\Root, Cert:\CurrentUser\Root | Sort-Object Thumbprint -Unique | ForEach-Object {
    "-----BEGIN CERTIFICATE-----"
    [Convert]::ToBase64String($_.RawData, "InsertLineBreaks")
    "-----END CERTIFICATE-----"
  } | Set-Content $pem -Encoding ascii
}
$env:NODE_EXTRA_CA_CERTS = $pem   # node / npm scripts
$env:AWS_CA_BUNDLE      = $pem   # aws CLI
# git: add  -c http.sslCAInfo="$pem"  to a git command when it fails
```

Nothing here changes Windows or Norton settings. Close the terminal and the variables are gone.

## 2. Encode and upload

Put the original `.mp4` files in a folder. The file name becomes the S3 folder name: `Chess Traps 1.mp4` becomes `chess-traps-1`.

Pick the course it belongs to as `track/level`, where track is `beginner`, `intermediate` or `advanced`, and level is `pawn`, `knight`, `bishop`, `rook`, `queen` or `king`.

```powershell
# See what it would do first
npm run video:local -- --src "C:\path\to\videos" --course intermediate/knight --match openings --dry-run
# Then for real
npm run video:local -- --src "C:\path\to\videos" --course intermediate/knight --match openings
```

| Flag | Meaning |
|---|---|
| `--src` | A folder of videos, or one video file |
| `--course` | Where it goes: `hls/{track}/{level}/{name}/` |
| `--match` | Only files whose path contains this text (a regular expression). Leave it out to take all files |
| `--dry-run` | List what would be encoded, change nothing |
| `--force` | Re-encode and overwrite videos already in S3 (see step 4) |
| `--keep` | Keep the local copy in `.hls-work\` after upload |

Each video gets 1080p and 720p streams in 6-second segments, and gaps in the audio are filled with silence. Already-uploaded videos are skipped unless you pass `--force`.

Optional: also keep the original in S3 so it can be re-encoded later:
```powershell
aws s3 cp "C:\path\to\videos\Openings 1.mp4" "s3://ecastore/chess/intermediate/knight/"
```

## 3. Add the lesson and seed it

For now, lessons come from `prisma/demo-lessons.ts` (the authoring tool replaces this later).

1. Add a **new module** entry. The seed skips modules it has already created, so adding lessons to an existing module does nothing.
   ```ts
   {
     track: "intermediate",
     level: "knight",
     module: "Opening ideas",
     lessons: [
       video("knight", "Openings 1", "Opening ideas · Part 1", 512, "intermediate"),
     ],
   },
   ```
   The `video(level, file, title, durationSec, track)` arguments are:
   - `file`: the original file name without `.mp4`. It must produce the same folder name as in step 2.
   - `durationSec`: the length in seconds. Get it with `ffprobe -v error -show_entries format=duration -of csv=p=0 "file.mp4"`.
2. Run `npm test`. It checks every checkpoint position.
3. Open a PR, merge it, and once Vercel has deployed, seed the live database:
   ```powershell
   $env:DATABASE_URL = "<Neon production URL>"   # from your .env; never paste it in chat
   npm run db:seed
   ```
   The seed only adds things and is safe to run again. It also publishes the course if it was a draft.

**Unlock order:** a learner reaches a level only after finishing every level before it in that track, and a new track unlocks after the previous track's King level.

## 4. Replacing a video that's already live

Re-encode over the same folder, then clear the CloudFront cache so viewers get the new files:

```powershell
npm run video:local -- --src "C:\path\to\videos" --course beginner/bishop --match "chess_traps_1_g001" --force
aws cloudfront create-invalidation --distribution-id E2AUZYLHGJCDGJ --paths "/hls/beginner/bishop/chess-traps-1-g001/*"
```

If the new encode is shorter, the extra old segments stay in S3. They're harmless because the new playlist doesn't list them.

## 5. Check it

Sign in at https://app.extonchessacademy.com/learn with an account that has a plan, open the lesson, and skip around the video.

| Problem | Likely cause |
|---|---|
| "Video is not available right now" | `CLOUDFRONT_*` env vars missing in Vercel |
| "This video needs an active plan" | The account has no entitlement for that course |
| Spinner forever | The folder name in the lesson doesn't match S3. Compare `videoS3Key` with `aws s3 ls s3://ecastore/hls/{track}/{level}/` |
| `AccessDenied` on upload | `eca-ops` is missing `s3:PutObject` on `ecastore/hls/*` (see `infra/terraform/iam-eca-ops-policy.json`) |
