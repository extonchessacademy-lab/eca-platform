# ECA platform infrastructure (skeleton).
# Credentials come from environment variables, never from this repo:
#   CLOUDFLARE_API_TOKEN, VERCEL_API_TOKEN, NEON_API_KEY
# Remote state: Terraform Cloud free tier or an R2 bucket (decide in week 1).

terraform {
  required_version = ">= 1.8"
  required_providers {
    cloudflare = { source = "cloudflare/cloudflare", version = "~> 5.0" }
    vercel     = { source = "vercel/vercel", version = "~> 3.0" }
    neon       = { source = "kislerdm/neon", version = "~> 0.9" }
  }
}

provider "cloudflare" {}
provider "vercel" {}
provider "neon" {}

variable "cloudflare_account_id" { type = string }
variable "github_repo" {
  type    = string
  default = "extonchessacademy-lab/eca-platform"
}
variable "environments" {
  type    = list(string)
  default = ["staging", "production"]
}

# --- Database: one Neon project, a branch per environment (previews branch per PR) ---
resource "neon_project" "eca" {
  name      = "eca-platform"
  region_id = "aws-us-east-1"
}

# --- Files: R2 bucket for images, PGN exports, certificates ---
resource "cloudflare_r2_bucket" "assets" {
  account_id = var.cloudflare_account_id
  name       = "eca-assets"
  location   = "ENAM"
}

# --- Web app: Vercel project linked to the GitHub repo ---
resource "vercel_project" "web" {
  name      = "eca-platform"
  framework = "nextjs"
  git_repository = {
    type = "github"
    repo = var.github_repo
  }
}

# Cloudflare Stream needs no Terraform resource: videos are uploaded by the app.
# Next: per-environment Vercel env vars wired from Neon branches and secrets.
