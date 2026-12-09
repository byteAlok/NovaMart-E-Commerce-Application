
# ======================================================
# Secrets Manager Configuration

variable "secret_name" {
  description = "Secrets Manager secret name"
  type        = string
  default     = "novamart/dev/config"
}

variable "secret_description" {
  description = "Description of the secret"
  type        = string
  default     = "NovaMart application secrets"
}
