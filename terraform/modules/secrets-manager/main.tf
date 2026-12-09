# ======================================================
# Secrets Manager Secret

resource "aws_secretsmanager_secret" "main" {
  name        = var.secret_name
  description = var.secret_description

  recovery_window_in_days = 7

  tags = {
    Name        = var.secret_name
    Project     = "NovaMart"
    Environment = "dev"
  }
}
