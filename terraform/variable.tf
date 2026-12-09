
# ======================================================
# 1. VPC Configuration

variable "vpc_name" {
  description = "Name of NovaMart VPC"
  type        = string
  default     = "novamart-dev-vpc"
}

variable "vpc_cidr" {
  description = "CIDR block of NovaMart VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "availability_zones" {
  description = "Availability Zones for NovaMart VPC"
  type        = list(string)

  default = [
    "us-west-2a",
    "us-west-2b"
  ]

  validation {
    condition     = length(var.availability_zones) > 0
    error_message = "At least one Availability Zone must be provided."
  }
}

variable "private_subnet_cidrs" {
  description = "CIDR blocks for private subnets"
  type        = list(string)

  default = [
    "10.0.11.0/24",
    "10.0.12.0/24"
  ]

  validation {
    condition     = length(var.private_subnet_cidrs) > 0
    error_message = "At least one private subnet CIDR must be provided."
  }
}

# ======================================================
# 2. RDS PostgreSQL Configuration

variable "rds_instance_class" {
  description = "RDS PostgreSQL instance class"
  type        = string
  default     = "db.t3.micro"
}

variable "rds_db_password" {
  description = "Master password for RDS PostgreSQL"
  type        = string
  sensitive   = true

  validation {
    condition     = length(var.rds_db_password) >= 8
    error_message = "RDS password must contain at least 8 characters."
  }
}

# ======================================================
# 3. DocumentDB Configuration

variable "documentdb_db_password" {
  description = "Master password for DocumentDB"
  type        = string
  sensitive   = true

  validation {
    condition     = length(var.documentdb_db_password) >= 8
    error_message = "DocumentDB password must contain at least 8 characters."
  }
}
