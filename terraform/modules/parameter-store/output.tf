
# ======================================================
# Parameter Store Outputs

output "parameter_name" {
  description = "Parameter Store parameter name"
  value       = aws_ssm_parameter.main.name
}

output "parameter_arn" {
  description = "Parameter Store parameter ARN"
  value       = aws_ssm_parameter.main.arn
}
