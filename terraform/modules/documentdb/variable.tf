
# ======================================================
# DocumentDB Configuration

variable "db_username" {
  description = "DocumentDB master username"
  type        = string
  default     = "novamart_admin"
}

variable "db_password" {
  description = "DocumentDB master password"
  type        = string
  sensitive   = true
}

variable "instance_class" {
  description = "DocumentDB instance class"
  type        = string
  default     = "db.t3.medium"
}

# ======================================================
# Network Configuration

variable "private_subnet_ids" {
  description = "Private subnet IDs for DocumentDB"
  type        = list(string)
}

variable "documentdb_security_group_id" {
  description = "Security Group ID for DocumentDB"
  type        = string
}
