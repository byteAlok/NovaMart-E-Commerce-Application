
# ======================================================
# Invalidation Lambda Outputs

output "lambda_function_name" {
  description = "CloudFront invalidation Lambda name"
  value       = aws_lambda_function.invalidation.function_name
}

output "lambda_function_arn" {
  description = "CloudFront invalidation Lambda ARN"
  value       = aws_lambda_function.invalidation.arn
}

# ======================================================
# EventBridge Outputs

output "eventbridge_rule_arn" {
  description = "Frontend EventBridge rule ARN"
  value       = aws_cloudwatch_event_rule.frontend_update.arn
}

output "eventbridge_rule_name" {
  description = "Frontend EventBridge rule name"
  value       = aws_cloudwatch_event_rule.frontend_update.name
}

# ======================================================
# Invalidation IAM Outputs

output "iam_role_arn" {
  description = "Invalidation Lambda IAM role ARN"
  value       = aws_iam_role.invalidation.arn
}
