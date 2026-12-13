# Terraform

AWS video delivery only (S3 + CloudFront signed cookies + MediaConvert role). Vercel and Neon are managed in
their consoles. Step-by-step setup for Windows/PowerShell: [docs/setup-video-email.md](../../docs/setup-video-email.md).

- Least-privilege IAM policy for the ops user: `iam-eca-ops-policy.json`.
- State is local for now (`terraform.tfstate`, git-ignored); move to an S3 backend before a second person applies.
