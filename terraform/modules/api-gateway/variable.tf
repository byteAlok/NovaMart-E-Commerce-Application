
# ============================================================
# Lambda Function ARNs

variable "lambda_function_arns" {
  description = "Map of Lambda service names to Lambda function ARNs"
  type        = map(string)

  validation {
    condition     = length(var.lambda_function_arns) > 0
    error_message = "At least one Lambda function ARN must be provided."
  }
}
