
# ======================================================
# Lambda Services Configuration

variable "lambda_services" {
  description = "List of NovaMart Lambda service names"
  type        = list(string)

  validation {
    condition     = length(var.lambda_services) > 0
    error_message = "At least one Lambda service must be provided."
  }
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

  validation {
    condition     = length(var.private_subnet_ids) > 0
    error_message = "At least one private subnet ID must be provided."
  }
}

variable "lambda_security_group_id" {
  description = "Lambda Security Group ID"
  type        = string
}
