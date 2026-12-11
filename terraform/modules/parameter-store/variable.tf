
# ======================================================
# Lambda Services Configuration

variable "lambda_services" {
  description = "List of NovaMart services requiring Parameter Store parameters"
  type        = list(string)

  validation {
    condition     = length(var.lambda_services) > 0
    error_message = "At least one service must be provided."
  }
}
