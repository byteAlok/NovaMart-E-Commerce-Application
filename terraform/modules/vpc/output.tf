
# ======================================================
# VPC OUTPUTS

output "vpc_id" {
  description = "ID of NovaMart VPC"
  value       = aws_vpc.main.id
}

output "vpc_cidr_block" {
  description = "CIDR block of NovaMart VPC"
  value       = aws_vpc.main.cidr_block
}

# ======================================================
# PUBLIC SUBNET OUTPUTS

output "public_subnet_ids" {
  description = "IDs of all public subnets"
  value       = aws_subnet.public[*].id
}

output "public_subnet_cidrs" {
  description = "CIDR blocks of public subnets"
  value       = aws_subnet.public[*].cidr_block
}

# ======================================================
# PRIVATE SUBNET OUTPUTS

output "private_subnet_ids" {
  description = "IDs of all private subnets"
  value       = aws_subnet.private[*].id
}

output "private_subnet_cidrs" {
  description = "CIDR blocks of private subnets"
  value       = aws_subnet.private[*].cidr_block
}

# ======================================================
# ROUTE TABLE OUTPUTS

output "public_route_table_id" {
  description = "ID of public route table"
  value       = aws_route_table.public.id
}

output "private_route_table_id" {
  description = "ID of private route table"
  value       = aws_route_table.private.id
}

# ======================================================
# INTERNET GATEWAY OUTPUT

output "internet_gateway_id" {
  description = "ID of NovaMart Internet Gateway"
  value       = aws_internet_gateway.main.id
}

# ======================================================
# SECURITY GROUP OUTPUTS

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
# VPC ENDPOINT OUTPUTS

output "s3_endpoint_id" {
  description = "ID of S3 Gateway VPC Endpoint"
  value       = aws_vpc_endpoint.s3.id
}

output "ssm_endpoint_id" {
  description = "ID of SSM Interface VPC Endpoint"
  value       = aws_vpc_endpoint.ssm.id
}

output "ssmmessages_endpoint_id" {
  description = "ID of SSM Messages Interface VPC Endpoint"
  value       = aws_vpc_endpoint.ssmmessages.id
}

output "ec2messages_endpoint_id" {
  description = "ID of EC2 Messages Interface VPC Endpoint"
  value       = aws_vpc_endpoint.ec2messages.id
}

output "secretsmanager_endpoint_id" {
  description = "ID of Secrets Manager Interface VPC Endpoint"
  value       = aws_vpc_endpoint.secretsmanager.id
}

output "logs_endpoint_id" {
  description = "ID of CloudWatch Logs Interface VPC Endpoint"
  value       = aws_vpc_endpoint.logs.id
}
