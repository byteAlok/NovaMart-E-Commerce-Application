
# ======================================================
# VPC Outputs

output "vpc_id" {
  description = "NovaMart VPC ID"
  value       = module.vpc.vpc_id
}

output "private_subnet_ids" {
  description = "Private subnet IDs"
  value       = module.vpc.private_subnet_ids
}

output "lambda_security_group_id" {
  description = "Lambda security group ID"
  value       = module.vpc.lambda_security_group_id
}

output "postgres_security_group_id" {
  description = "PostgreSQL security group ID"
  value       = module.vpc.postgres_security_group_id
}

output "documentdb_security_group_id" {
  description = "DocumentDB security group ID"
  value       = module.vpc.documentdb_security_group_id
}

# ======================================================
# RDS PostgreSQL Outputs

output "rds_endpoint" {
  description = "RDS PostgreSQL endpoint"
  value       = module.rds.db_endpoint
}

output "rds_address" {
  description = "RDS PostgreSQL address"
  value       = module.rds.db_address
}

output "rds_port" {
  description = "RDS PostgreSQL port"
  value       = module.rds.db_port
}

output "rds_database_name" {
  description = "RDS PostgreSQL database name"
  value       = module.rds.db_name
}

# ======================================================
# DocumentDB Outputs

output "documentdb_endpoint" {
  description = "DocumentDB cluster endpoint"
  value       = module.documentdb.cluster_endpoint
}

output "documentdb_reader_endpoint" {
  description = "DocumentDB reader endpoint"
  value       = module.documentdb.reader_endpoint
}

output "documentdb_port" {
  description = "DocumentDB port"
  value       = module.documentdb.cluster_port
}

# ======================================================
# S3 Outputs

output "frontend_bucket_name" {
  description = "Frontend S3 bucket name"
  value       = module.s3.frontend_bucket_id
}

output "frontend_bucket_arn" {
  description = "Frontend S3 bucket ARN"
  value       = module.s3.frontend_bucket_arn
}

output "backend_bucket_name" {
  description = "Backend S3 bucket name"
  value       = module.s3.backend_bucket_id
}

output "backend_bucket_arn" {
  description = "Backend S3 bucket ARN"
  value       = module.s3.backend_bucket_arn
}

# ======================================================
# Secrets Manager Outputs

output "secret_name" {
  description = "Secrets Manager secret name"
  value       = module.secrets_manager.secret_name
}

output "secret_arn" {
  description = "Secrets Manager secret ARN"
  value       = module.secrets_manager.secret_arn
}

# ======================================================
# Parameter Store Outputs

output "parameter_names" {
  description = "NovaMart service-specific Parameter Store names"
  value       = module.parameter_store.parameter_names
}

output "parameter_arns" {
  description = "NovaMart service-specific Parameter Store ARNs"
  value       = module.parameter_store.parameter_arns
}

# ======================================================
# IAM Outputs

output "lambda_role_name" {
  description = "Shared Lambda IAM role name"
  value       = module.iam.lambda_role_name
}

output "lambda_role_arn" {
  description = "Shared Lambda IAM role ARN"
  value       = module.iam.lambda_role_arn
}

# ======================================================
# Lambda Outputs

output "lambda_function_names" {
  description = "Created Lambda function names"
  value       = module.lambda.lambda_function_names
}

output "lambda_function_arns" {
  description = "Created Lambda function ARNs"
  value       = module.lambda.lambda_function_arns
}

# ======================================================
# CloudFront Outputs

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID"
  value       = module.cloudfront.distribution_id
}

output "cloudfront_distribution_arn" {
  description = "CloudFront distribution ARN"
  value       = module.cloudfront.distribution_arn
}

output "cloudfront_domain_name" {
  description = "CloudFront distribution domain name"
  value       = module.cloudfront.distribution_domain_name
}

output "frontend_website_url" {
  description = "NovaMart frontend website URL"
  value       = "https://${module.cloudfront.distribution_domain_name}"
}

# ======================================================
# Cache Invalidation Outputs

# output "cache_invalidation_lambda_name" {
#   description = "CloudFront invalidation Lambda name"
#   value       = module.cache_invalidation.lambda_function_name
# }

# output "cache_invalidation_lambda_arn" {
#   description = "CloudFront invalidation Lambda ARN"
#   value       = module.cache_invalidation.lambda_function_arn
# }

# output "frontend_eventbridge_rule_arn" {
#   description = "Frontend EventBridge rule ARN"
#   value       = module.cache_invalidation.eventbridge_rule_arn
# }

# output "frontend_eventbridge_rule_name" {
#   description = "Frontend EventBridge rule name"
#   value       = module.cache_invalidation.eventbridge_rule_name
# }

# ======================================================
# Compute Outputs

output "ssm_ec2_instance_id" {
  description = "NovaMart SSM EC2 Instance ID"
  value       = module.compute.instance_id
}

output "ssm_ec2_private_ip" {
  description = "NovaMart EC2 Private IP"
  value       = module.compute.instance_private_ip
}

output "ssm_ec2_public_ip" {
  description = "NovaMart EC2 Public IP"
  value       = module.compute.instance_public_ip
}

output "ssm_ec2_iam_role_arn" {
  description = "NovaMart EC2 IAM Role ARN"
  value       = module.compute.iam_role_arn
}

# ======================================================
# ElastiCache Outputs

output "valkey_replication_group_id" {
  value = module.elasticache.replication_group_id
}

output "valkey_primary_endpoint" {
  value = module.elasticache.primary_endpoint
}

output "valkey_port" {
  value = module.elasticache.port
}

# ============================================================
# API Gateway Outputs

output "api_gateway_id" {
  description = "NovaMart API Gateway ID"
  value       = module.api_gateway.api_id
}

output "api_gateway_endpoint" {
  description = "NovaMart API Gateway endpoint"
  value       = module.api_gateway.api_endpoint
}

output "api_gateway_stage" {
  description = "NovaMart API Gateway stage"
  value       = module.api_gateway.api_stage_name
}
