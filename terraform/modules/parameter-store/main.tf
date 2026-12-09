
# ======================================================
# Parameter Store Parameter

resource "aws_ssm_parameter" "main" {
  name        = var.parameter_name
  description = var.parameter_description

  type  = "String"
  value = "{}"
  tier  = "Standard"

  tags = {
    Name        = var.parameter_name
    Project     = "NovaMart"
    Environment = "dev"
  }
}
