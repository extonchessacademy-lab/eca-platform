# Terraform

Not applied yet. Before the first `terraform apply`:

1. Choose remote state (Terraform Cloud free tier, or an S3 backend).
2. Create the CloudFront signing key pair locally (keep the private key out of git):
   ```bash
   openssl genrsa -out cf-private.pem 2048
   openssl rsa -pubout -in cf-private.pem -out cf-public.pem
   ```
3. Export AWS credentials (`AWS_PROFILE`), `VERCEL_API_TOKEN`, `NEON_API_KEY`.
4. `terraform init && terraform plan -var "cloudfront_public_key_pem=$(cat cf-public.pem)"`
5. After apply, put outputs + the private key in Vercel: `CLOUDFRONT_DOMAIN`, `CLOUDFRONT_KEY_PAIR_ID`,
   `CLOUDFRONT_PRIVATE_KEY` (base64 of cf-private.pem), `CLOUDFRONT_COOKIE_DOMAIN`, and `MEDIACONVERT_ROLE_ARN` for the transcode script.

Signed cookies only work when the app and the media host share a parent domain
(e.g. `app.extonchessacademy.com` + `media.extonchessacademy.com`). Set `media_domain` and `media_certificate_arn` for that.
