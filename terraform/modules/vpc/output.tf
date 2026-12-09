
# ======================================================
# VPC Outputs

output "vpc_id" {
  description = "ID of NovaMart VPC"
  value       = aws_vpc.main.id
}

output "vpc_cidr_block" {
  description = "CIDR block of NovaMart VPC"
  value       = aws_vpc.main.cidr_block
}

# ======================================================
# Subnet Outputs

output "private_subnet_ids" {
  description = "IDs of all private subnets"
  value       = aws_subnet.private[*].id
}

output "private_subnet_cidrs" {
  description = "CIDR blocks of all private subnets"
  value       = aws_subnet.private[*].cidr_block
}

# ======================================================
# Route Table Outputs

output "private_route_table_id" {
  description = "ID of private route table"
  value       = aws_route_table.private.id
}

# ======================================================
# Security Group Outputs

output "lambda_security_group_id" {
  description = "ID of Lambda Security Group"
  value       = aws_security_group.lambda.id
}

output "documentdb_security_group_id" {
  description = "ID of DocumentDB Security Group"
  value       = aws_security_group.documentdb.id
}

output "ec2_security_group_id" {
  description = "ID of EC2 Security Group"
  value       = aws_security_group.ec2.id
}

output "endpoints_security_group_id" {
  description = "ID of VPC Endpoints Security Group"
  value       = aws_security_group.endpoints.id
}

output "postgres_security_group_id" {
  description = "ID of PostgreSQL Security Group"
  value       = aws_security_group.postgres.id
}

output "elasticache_security_group_id" {
  description = "ID of ElastiCache Security Group"
  value       = aws_security_group.elasticache.id
}

# ======================================================
# VPC Endpoint Outputs

output "s3_endpoint_id" {
  description = "ID of S3 Gateway VPC Endpoint"
  value       = aws_vpc_endpoint.s3.id
}

output "ssm_endpoint_id" {
  description = "ID of SSM Interface VPC Endpoint"
  value       = aws_vpc_endpoint.ssm.id
}

output "ssmmessages_endpoint_id" {
  description = "ID of SSM Messages VPC Endpoint"
  value       = aws_vpc_endpoint.ssmmessages.id
}

output "ec2messages_endpoint_id" {
  description = "ID of EC2 Messages VPC Endpoint"
  value       = aws_vpc_endpoint.ec2messages.id
}

output "secretsmanager_endpoint_id" {
  description = "ID of Secrets Manager VPC Endpoint"
  value       = aws_vpc_endpoint.secretsmanager.id
}

output "logs_endpoint_id" {
  description = "ID of CloudWatch Logs VPC Endpoint"
  value       = aws_vpc_endpoint.logs.id
}

# ======================================================
