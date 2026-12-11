
# ============================================================
# API Gateway Outputs

output "api_id" {
  description = "NovaMart API Gateway ID"
  value       = aws_apigatewayv2_api.main.id
}

output "api_endpoint" {
  description = "NovaMart API Gateway endpoint"
  value       = aws_apigatewayv2_stage.dev.invoke_url
}

output "api_execution_arn" {
  description = "NovaMart API Gateway execution ARN"
  value       = aws_apigatewayv2_api.main.execution_arn
}

output "api_stage_name" {
  description = "NovaMart API Gateway stage name"
  value       = aws_apigatewayv2_stage.dev.name
}
