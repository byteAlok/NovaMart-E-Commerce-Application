

# ======================================================
# Lambda Services Configuration

variable "lambda_services" {
  description = "List of NovaMart Lambda service names"
  type        = list(string)
}

# ======================================================
# IAM Configuration

variable "lambda_role_arn" {
  description = "Shared Lambda execution role ARN"
  type        = string
}

# ======================================================
# VPC Configuration

variable "private_subnet_ids" {
  description = "Private subnet IDs for Lambda functions"
  type        = list(string)
}

variable "lambda_security_group_id" {
  description = "Lambda Security Group ID"
  type        = string
}

