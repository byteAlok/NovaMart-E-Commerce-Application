
# ======================================================
# Service-Specific Parameter Store Parameters

resource "aws_ssm_parameter" "main" {
  for_each = toset(var.lambda_services)

  name        = "/novamart/dev/${each.key}-config"
  description = "NovaMart ${each.key} service configuration"

  type  = "String"
  value = "{}"
  # tier  = "Standard"
  tier  = "Advanced"

  tags = {
    Name        = "/novamart/dev/${each.key}-config"
    Service     = each.key
    Project     = "NovaMart"
    Environment = "dev"
  }

  # Preserve values updated manually in Parameter Store
  lifecycle {
    ignore_changes = [
      value
    ]
  }
}
