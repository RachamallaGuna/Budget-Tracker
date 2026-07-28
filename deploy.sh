#!/usr/bin/env bash
# Deploy this static site to S3 + invalidate CloudFront cache.
# Usage: ./deploy.sh your-bucket-name YOUR_CLOUDFRONT_DISTRIBUTION_ID
set -e

BUCKET_NAME="$1"
DISTRIBUTION_ID="$2"

if [ -z "$BUCKET_NAME" ]; then
  echo "Usage: ./deploy.sh <bucket-name> [cloudfront-distribution-id]"
  exit 1
fi

echo "Syncing files to s3://$BUCKET_NAME ..."
aws s3 sync . "s3://$BUCKET_NAME" \
  --exclude ".git/*" \
  --exclude "*.sh" \
  --exclude "README.md" \
  --exclude ".gitignore" \
  --delete

if [ -n "$DISTRIBUTION_ID" ]; then
  echo "Invalidating CloudFront cache for distribution $DISTRIBUTION_ID ..."
  aws cloudfront create-invalidation \
    --distribution-id "$DISTRIBUTION_ID" \
    --paths "/*"
else
  echo "No CloudFront distribution ID provided — skipping cache invalidation."
fi

echo "Deploy complete."
