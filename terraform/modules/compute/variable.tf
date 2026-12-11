
# ======================================================
# EC2 Instance Type

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro"
}

# ======================================================
# Public Subnets

variable "public_subnet_ids" {
  description = "Public subnet IDs for EC2"
  type        = list(string)

  validation {
    condition     = length(var.public_subnet_ids) >= 1
    error_message = "At least one public subnet ID must be provided."
  }
}

# ======================================================
# EC2 Security Group

variable "ec2_security_group_id" {
  description = "EC2 security group ID"
  type        = string
}
