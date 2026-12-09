
# ======================================================
# Parameter Store Configuration

variable "parameter_name" {
  description = "Parameter Store parameter name"
  type        = string
  default     = "/novamart/dev/config"
}

variable "parameter_description" {
  description = "Description of the Parameter Store parameter"
  type        = string
  default     = "NovaMart application configuration"
}
