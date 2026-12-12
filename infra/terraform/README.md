# Terraform

Skeleton only; not applied yet. Before the first `terraform apply`:

1. Choose remote state (Terraform Cloud free tier recommended).
2. Export `CLOUDFLARE_API_TOKEN`, `VERCEL_API_TOKEN`, `NEON_API_KEY` in your shell or CI secrets.
3. `terraform init && terraform plan -var cloudflare_account_id=...`

Provider versions are pinned loosely; run `terraform init -upgrade` and review the lock file on first use.
