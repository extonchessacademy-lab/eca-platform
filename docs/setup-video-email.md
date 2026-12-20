# Setup: S3 + CloudFront video and Resend email (Windows / PowerShell)

Never paste keys into chat or commit them. Use the least-privilege IAM user below, not your root account.

## 1. AWS profile + `terraform apply`

1. Install tools (new PowerShell window afterwards):
   ```powershell
   winget install Amazon.AWSCLI
   winget install Hashicorp.Terraform
   ```
2. AWS console → IAM → Users → **Create user** `eca-ops` (no console access).
   Permissions → **Create inline policy** → JSON → paste `infra/terraform/iam-eca-ops-policy.json` → name it `eca-ops`.
   It includes `mediaconvert:TagResource`, because the transcode script tags its jobs.
   Then Security credentials → **Create access key** → "Command Line Interface".
3. Save it as a profile (prompts for the key; region `us-east-1`, output `json`):
   ```powershell
   aws configure --profile eca
   $env:AWS_PROFILE = "eca"
   aws sts get-caller-identity          # should show user/eca-ops
   aws s3 ls s3://ecastore/chess/       # should list beginner/ intermediate/ advanced/
   ```
4. Create the CloudFront signing key (OpenSSL ships with Git for Windows). Keep these files out of git (.gitignore covers them):
   ```powershell
   cd infra\terraform
   $openssl = "C:\Program Files\Git\usr\bin\openssl.exe"
   & $openssl genrsa -out cf-private.pem 2048
   & $openssl rsa -pubout -in cf-private.pem -out cf-public.pem
   ```
5. Apply (first time without a custom domain):
   ```powershell
   $env:TF_VAR_cloudfront_public_key_pem = Get-Content cf-public.pem -Raw
   terraform init
   terraform plan -out tfplan
   terraform apply tfplan
   terraform output
   ```
   Note `cloudfront_domain`, `cloudfront_key_pair_id`, `mediaconvert_role_arn`.
   State is local (`terraform.tfstate`): back it up; it is git-ignored.
6. Transcode the videos (repo root, `.env.local` with `MEDIACONVERT_ROLE_ARN=<output>`):
   ```powershell
   npm run video:transcode -- --dry-run
   npm run video:transcode
   ```

## 2. Media domain + Vercel values

Signed cookies only reach CloudFront when the app and video host share a parent domain.

1. AWS Certificate Manager, region **us-east-1** → Request certificate → `media.extonchessacademy.com` → DNS validation.
   Add the CNAME it shows at your DNS provider (Wix → Domains → Manage DNS). Wait for "Issued"; copy the ARN.
2. Re-apply with the domain:
   ```powershell
   $env:TF_VAR_media_domain = "media.extonchessacademy.com"
   $env:TF_VAR_media_certificate_arn = "<ACM ARN>"
   terraform plan -out tfplan
   terraform apply tfplan
   ```
   Then add DNS CNAME `media` → the `cloudfront_domain` output.
3. Point the app at `app.extonchessacademy.com`: Vercel → eca-platform → Settings → Domains → Add, and create the CNAME it shows.
4. Base64 the private key for Vercel:
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("cf-private.pem")) | Set-Clipboard
   ```
5. Vercel → Settings → Environment Variables (Production + Preview, mark Sensitive):

   | Name | Value |
   |---|---|
   | `CLOUDFRONT_DOMAIN` | `media.extonchessacademy.com` |
   | `CLOUDFRONT_COOKIE_DOMAIN` | `.extonchessacademy.com` |
   | `CLOUDFRONT_KEY_PAIR_ID` | `terraform output cloudfront_key_pair_id` |
   | `CLOUDFRONT_PRIVATE_KEY` | the base64 from step 4 (clipboard) |

   Redeploy. Then store `cf-private.pem` somewhere safe (password manager) and delete the local copy.

## 3. Resend

1. Sign up at resend.com with the ECA email.
2. Domains → Add `extonchessacademy.com` → add its DNS records (SPF/DKIM TXT + MX on `send.`) in Wix DNS → Verify.
3. API Keys → Create, permission **Sending access**, domain `extonchessacademy.com`.
4. Vercel env vars (Production + Preview):

   | Name | Value |
   |---|---|
   | `RESEND_API_KEY` | `re_...` (Sensitive) |
   | `EMAIL_FROM` | `Exton Chess Academy <noreply@extonchessacademy.com>` |
   | `ADMIN_ALERT_EMAIL` | comma-separated admin addresses |

   Redeploy. Test: submit a review on the site; admins get an alert email.

## Free option: encode on your own PC (no MediaConvert)

Step-by-step guide: [docs/runbooks/add-video.md](runbooks/add-video.md).

Needs ffmpeg (`winget install Gyan.FFmpeg`) and `s3:PutObject` on `ecastore/hls/*` for eca-ops (see `infra/terraform/iam-eca-ops-policy.json`).

```powershell
$env:AWS_PROFILE="eca"
npm run video:local -- --src "C:\path\to\videos" --course beginner/bishop --match traps --dry-run
npm run video:local -- --src "C:\path\to\videos" --course beginner/bishop --match traps
```

It writes 1080p + 720p HLS to `s3://ecastore/hls/{track}/{level}/{name}/`, the same layout MediaConvert produces, and skips videos already uploaded.
