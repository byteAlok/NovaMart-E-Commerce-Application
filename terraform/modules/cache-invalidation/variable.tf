
# ======================================================
# Frontend S3 Bucket Configuration

variable "frontend_bucket_name" {
  description = "Existing frontend S3 bucket name"
  type        = string
}

# ======================================================
# CloudFront Distribution Configuration

variable "cloudfront_distribution_id" {
  description = "CloudFront distribution ID"
  type        = string
}

variable "cloudfront_distribution_arn" {
  description = "CloudFront distribution ARN"
  type        = string
}
