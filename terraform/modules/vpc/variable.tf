
# ======================================================
# VPC NAME

variable "vpc_name" {
  description = "Name of the NovaMart VPC"
  type        = string
}

# ======================================================
# VPC CIDR

variable "vpc_cidr" {
  description = "CIDR block of the NovaMart VPC"
  type        = string

  validation {
    condition     = can(cidrnetmask(var.vpc_cidr))
    error_message = "Provide a valid VPC CIDR block."
  }
}

# ======================================================
# AWS REGION

variable "aws_region" {
  description = "AWS region for NovaMart infrastructure"
  type        = string
}

# ======================================================
# AVAILABILITY ZONES

variable "availability_zones" {
  description = "Availability zones for NovaMart subnets"
  type        = list(string)

  validation {
    condition     = length(var.availability_zones) == 2
    error_message = "NovaMart VPC requires exactly two availability zones."
  }
}

# ======================================================
# PUBLIC SUBNET CIDRS

variable "public_subnet_cidrs" {
  description = "CIDR blocks for public subnets"
  type        = list(string)

  validation {
    condition     = length(var.public_subnet_cidrs) == 2
    error_message = "NovaMart requires exactly two public subnet CIDRs."
  }
}

# ======================================================
# PRIVATE SUBNET CIDRS

variable "private_subnet_cidrs" {
  description = "CIDR blocks for private subnets"
  type        = list(string)

  validation {
    condition     = length(var.private_subnet_cidrs) == 2
    error_message = "NovaMart requires exactly two private subnet CIDRs."
  }
}
