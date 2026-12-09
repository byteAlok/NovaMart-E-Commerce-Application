

# ======================================================
# Lambda Function Names

output "lambda_function_names" {
  description = "Created Lambda function names"

  value = [
    for lambda in aws_lambda_function.main :
    lambda.function_name
  ]
}

# ======================================================
# Lambda Function ARNs

output "lambda_function_arns" {
  description = "Created Lambda function ARNs"

  value = {
    for service, lambda in aws_lambda_function.main :
    service => lambda.arn
  }
}

# ======================================================
# Lambda Function IDs

output "lambda_function_ids" {
  description = "Created Lambda function IDs"

  value = {
    for service, lambda in aws_lambda_function.main :
    service => lambda.id
  }
}
