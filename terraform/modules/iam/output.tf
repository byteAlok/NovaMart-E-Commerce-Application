
# ======================================================
# Lambda IAM Role Outputs

output "lambda_role_id" {
  description = "Lambda IAM role ID"
  value       = aws_iam_role.lambda.id
}

output "lambda_role_name" {
  description = "Lambda IAM role name"
  value       = aws_iam_role.lambda.name
}

output "lambda_role_arn" {
  description = "Lambda IAM role ARN"
  value       = aws_iam_role.lambda.arn
}
