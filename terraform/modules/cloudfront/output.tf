
# ======================================================
# FRONTEND CLOUDFRONT OUTPUTS

output "distribution_id" {
  description = "Frontend CloudFront Distribution ID"
  value       = aws_cloudfront_distribution.frontend.id
}

output "distribution_arn" {
  description = "Frontend CloudFront Distribution ARN"
  value       = aws_cloudfront_distribution.frontend.arn
}

output "distribution_domain_name" {
  description = "Frontend CloudFront Domain Name"
  value       = aws_cloudfront_distribution.frontend.domain_name
}

output "distribution_hosted_zone_id" {
  description = "Frontend CloudFront Hosted Zone ID"
  value       = aws_cloudfront_distribution.frontend.hosted_zone_id
}

# ======================================================
# BACKEND CLOUDFRONT OUTPUTS

output "backend_distribution_id" {
  description = "Backend CloudFront Distribution ID"
  value       = aws_cloudfront_distribution.backend.id
}

output "backend_distribution_arn" {
  description = "Backend CloudFront Distribution ARN"
  value       = aws_cloudfront_distribution.backend.arn
}

output "backend_distribution_domain_name" {
  description = "Backend CloudFront Domain Name"
  value       = aws_cloudfront_distribution.backend.domain_name
}

output "backend_distribution_hosted_zone_id" {
  description = "Backend CloudFront Hosted Zone ID"
  value       = aws_cloudfront_distribution.backend.hosted_zone_id
}
