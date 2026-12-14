-- Videos move from Cloudflare Stream to S3 + CloudFront (HLS).
ALTER TABLE "Video" RENAME COLUMN "streamUid" TO "s3Key";
ALTER INDEX "Video_streamUid_key" RENAME TO "Video_s3Key_key";
