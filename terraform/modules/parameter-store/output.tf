
# ======================================================
# Parameter Store Names

output "parameter_names" {
  description = "Service-specific Parameter Store parameter names"

  value = {
    for service, parameter in aws_ssm_parameter.main :
    service => parameter.name
  }
}

# ======================================================
# Parameter Store ARNs

output "parameter_arns" {
  description = "Service-specific Parameter Store parameter ARNs"

  value = {
    for service, parameter in aws_ssm_parameter.main :
    service => parameter.arn
  }
}
