# ECA platform infrastructure.
# Credentials come from environment variables, never from this repo: AWS_PROFILE.
# Scope: AWS video delivery only. Vercel and Neon already exist and are managed in their consoles
# (add them here later with `terraform import`, never by creating new ones).
# Cost decision (2026-12-13): videos are served from the existing S3 bucket via CloudFront signed
# cookies instead of Cloudflare Stream; Cloudflare R2 dropped (files share the S3 bucket).

terraform {
  required_version = ">= 1.8"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}

provider "aws" { region = var.aws_region }

variable "aws_region" {
  type    = string
  default = "us-east-1"
}
variable "video_bucket" {
  type    = string
  default = "ecastore"
}
variable "media_domain" {
  description = "Custom media host on the same parent domain as the app, e.g. media.extonchessacademy.com (needed for signed cookies)"
  type        = string
  default     = ""
}
variable "media_certificate_arn" {
  description = "ACM certificate (us-east-1) for media_domain"
  type        = string
  default     = ""
}
variable "cloudfront_public_key_pem" {
  description = "Public half of the CloudFront signing key (private half goes to Vercel as CLOUDFRONT_PRIVATE_KEY)"
  type        = string
}
variable "app_origins" {
  type    = list(string)
  default = ["https://extonchessacademy.com", "https://app.extonchessacademy.com"]
}
# --- Video: private S3 bucket (existing) + CloudFront with signed cookies ---
data "aws_s3_bucket" "videos" {
  bucket = var.video_bucket
}

resource "aws_s3_bucket_public_access_block" "videos" {
  bucket                  = data.aws_s3_bucket.videos.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_cloudfront_origin_access_control" "videos" {
  name                              = "eca-videos"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_public_key" "signer" {
  name        = "eca-video-signer"
  encoded_key = var.cloudfront_public_key_pem
}

resource "aws_cloudfront_key_group" "signer" {
  name  = "eca-video-signers"
  items = [aws_cloudfront_public_key.signer.id]
}

data "aws_cloudfront_cache_policy" "optimized" {
  name = "Managed-CachingOptimized"
}

resource "aws_cloudfront_response_headers_policy" "hls_cors" {
  name = "eca-hls-cors"
  cors_config {
    # Cookies are sent (hls.js withCredentials), so CloudFront forbids "*": list what HLS playback sends.
    access_control_allow_credentials = true
    access_control_allow_headers { items = ["Range", "Origin", "Accept", "Content-Type"] }
    access_control_expose_headers { items = ["Content-Length", "Content-Range", "Accept-Ranges"] }
    access_control_max_age_sec = 3600
    access_control_allow_methods { items = ["GET", "HEAD", "OPTIONS"] }
    access_control_allow_origins { items = var.app_origins }
    origin_override = true
  }
}

resource "aws_cloudfront_distribution" "videos" {
  enabled     = true
  comment     = "ECA HLS video (signed cookies)"
  price_class = "PriceClass_100" # US/Canada/Europe edges only: cheapest
  aliases     = var.media_domain == "" ? [] : [var.media_domain]

  origin {
    domain_name              = data.aws_s3_bucket.videos.bucket_regional_domain_name
    origin_id                = "s3-videos"
    origin_access_control_id = aws_cloudfront_origin_access_control.videos.id
  }

  # Only HLS output is reachable; originals under chess/ stay private.
  ordered_cache_behavior {
    path_pattern               = "/hls/*"
    target_origin_id           = "s3-videos"
    viewer_protocol_policy     = "https-only"
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    cache_policy_id            = data.aws_cloudfront_cache_policy.optimized.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.hls_cors.id
    trusted_key_groups         = [aws_cloudfront_key_group.signer.id]
    compress                   = true
  }

  default_cache_behavior {
    target_origin_id       = "s3-videos"
    viewer_protocol_policy = "https-only"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    cache_policy_id        = data.aws_cloudfront_cache_policy.optimized.id
    trusted_key_groups     = [aws_cloudfront_key_group.signer.id]
  }

  restrictions {
    geo_restriction { restriction_type = "none" }
  }

  viewer_certificate {
    cloudfront_default_certificate = var.media_domain == ""
    acm_certificate_arn            = var.media_domain == "" ? null : var.media_certificate_arn
    ssl_support_method             = var.media_domain == "" ? null : "sni-only"
    minimum_protocol_version       = var.media_domain == "" ? "TLSv1" : "TLSv1.2_2021"
  }
}

data "aws_caller_identity" "current" {}

# The bucket policy is replaced as a whole, so it keeps ECA's existing statements:
# AWS Cost & Usage Reports (billingreports) writing billing files into this bucket.
# Then CloudFront may read hls/* only.
resource "aws_s3_bucket_policy" "videos" {
  bucket = data.aws_s3_bucket.videos.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "Stmt1335892150622"
        Effect    = "Allow"
        Principal = { Service = "billingreports.amazonaws.com" }
        Action    = ["s3:GetBucketAcl", "s3:GetBucketPolicy"]
        Resource  = data.aws_s3_bucket.videos.arn
        Condition = {
          StringEquals = {
            "aws:SourceArn"     = "arn:aws:cur:us-east-1:${data.aws_caller_identity.current.account_id}:definition/*"
            "aws:SourceAccount" = data.aws_caller_identity.current.account_id
          }
        }
      },
      {
        Sid       = "Stmt1335892526596"
        Effect    = "Allow"
        Principal = { Service = "billingreports.amazonaws.com" }
        Action    = "s3:PutObject"
        Resource  = "${data.aws_s3_bucket.videos.arn}/*"
        Condition = {
          StringEquals = {
            "aws:SourceArn"     = "arn:aws:cur:us-east-1:${data.aws_caller_identity.current.account_id}:definition/*"
            "aws:SourceAccount" = data.aws_caller_identity.current.account_id
          }
        }
      },
      {
        Sid       = "CloudFrontReadsHls"
        Effect    = "Allow"
        Principal = { Service = "cloudfront.amazonaws.com" }
        Action    = "s3:GetObject"
        Resource  = "${data.aws_s3_bucket.videos.arn}/hls/*"
        Condition = { StringEquals = { "AWS:SourceArn" = aws_cloudfront_distribution.videos.arn } }
      },
    ]
  })
}

# --- MediaConvert role: reads chess/*, writes hls/* ---
resource "aws_iam_role" "mediaconvert" {
  name = "eca-mediaconvert"
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Principal = { Service = "mediaconvert.amazonaws.com" }, Action = "sts:AssumeRole" }]
  })
}

resource "aws_iam_role_policy" "mediaconvert" {
  role = aws_iam_role.mediaconvert.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Effect = "Allow", Action = ["s3:GetObject"], Resource = "${data.aws_s3_bucket.videos.arn}/chess/*" },
      { Effect = "Allow", Action = ["s3:PutObject"], Resource = "${data.aws_s3_bucket.videos.arn}/hls/*" },
    ]
  })
}

output "cloudfront_domain" { value = aws_cloudfront_distribution.videos.domain_name }
output "cloudfront_key_pair_id" { value = aws_cloudfront_public_key.signer.id }
output "mediaconvert_role_arn" { value = aws_iam_role.mediaconvert.arn }
