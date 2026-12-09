
# ======================================================
# Database Configuration

variable "db_name" {
  description = "PostgreSQL database name"
  type        = string
  default     = "novamart"
}

variable "db_username" {
  description = "PostgreSQL master username"
  type        = string
  default     = "novamart_admin"
}

variable "db_password" {
  description = "PostgreSQL master password"
  type        = string
  sensitive   = true
}

variable "instance_class" {
  description = "RDS PostgreSQL instance class"
  type        = string
}

# ======================================================
# Network Configuration

variable "private_subnet_ids" {
  description = "Private subnet IDs for RDS"
  type        = list(string)
}

variable "postgres_security_group_id" {
  description = "Security Group ID for PostgreSQL"
  type        = string
}
