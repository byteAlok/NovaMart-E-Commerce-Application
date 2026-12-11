
# ======================================================
# Frontend Bucket Outputs

output "frontend_bucket_id" {
  description = "ID of NovaMart frontend S3 bucket"
  value       = aws_s3_bucket.frontend.id
}

output "frontend_bucket_arn" {
  description = "ARN of NovaMart frontend S3 bucket"
  value       = aws_s3_bucket.frontend.arn
}

output "frontend_bucket_domain_name" {
  description = "Regional domain name of frontend S3 bucket"
  value       = aws_s3_bucket.frontend.bucket_regional_domain_name
}

# ======================================================
# Backend Bucket Outputs

output "backend_bucket_id" {
  description = "ID of NovaMart backend files S3 bucket"
  value       = aws_s3_bucket.backend.id
}

output "backend_bucket_arn" {
  description = "ARN of NovaMart backend files S3 bucket"
  value       = aws_s3_bucket.backend.arn
}

output "backend_bucket_domain_name" {
  description = "Regional domain name of backend S3 bucket"
  value       = aws_s3_bucket.backend.bucket_regional_domain_name
}
