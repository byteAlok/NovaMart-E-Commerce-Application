
# ======================================================
# Existing Infrastructure Resource Lookup

data "aws_s3_bucket" "backend" {
  bucket = "novamart-backend-files2"
}

data "aws_secretsmanager_secret" "main" {
  name = "novamart/dev/config"
}

data "aws_caller_identity" "current" {}

data "aws_region" "current" {}

# ======================================================
# Lambda IAM Execution Role

resource "aws_iam_role" "lambda" {
  name = "novamart-lambda-execution-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"

    Statement = [
      {
        Effect = "Allow"

        Principal = {
          Service = "lambda.amazonaws.com"
        }

        Action = "sts:AssumeRole"
      }
    ]
  })

  tags = {
    Name        = "novamart-lambda-execution-role"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# Lambda Basic Execution Permissions
# CloudWatch Logs Access

resource "aws_iam_role_policy_attachment" "lambda_basic" {
  role       = aws_iam_role.lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

# ======================================================
# Lambda VPC Access Permissions

resource "aws_iam_role_policy_attachment" "lambda_vpc" {
  role       = aws_iam_role.lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}

# ======================================================
# Lambda S3, Secrets Manager & Parameter Store Permissions

resource "aws_iam_role_policy" "lambda_access" {
  name = "novamart-lambda-resource-access"
  role = aws_iam_role.lambda.id

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [

      # ==================================================
      # S3 Bucket Access

      {
        Sid    = "NovaMartS3BucketAccess"
        Effect = "Allow"

        Action = [
          "s3:ListBucket",
          "s3:GetBucketLocation"
        ]

        Resource = data.aws_s3_bucket.backend.arn
      },

      # ==================================================
      # S3 Object Access
      # All Lambda Services: Upload, Download & Delete

      {
        Sid    = "NovaMartS3ObjectAccess"
        Effect = "Allow"

        Action = [
          "s3:GetObject",
          "s3:PutObject",
          "s3:DeleteObject",
          "s3:AbortMultipartUpload"
        ]

        Resource = "${data.aws_s3_bucket.backend.arn}/*"
      },

      # ==================================================
      # Secrets Manager Access
      # Shared Secret for All Lambda Services

      {
        Sid    = "NovaMartSecretsManagerAccess"
        Effect = "Allow"

        Action = [
          "secretsmanager:GetSecretValue",
          "secretsmanager:DescribeSecret"
        ]

        Resource = data.aws_secretsmanager_secret.main.arn
      },

      # ==================================================
      # Parameter Store Access
      # Service-Specific Parameters
      # Example: auth-config, product-config, cart-config

      {
        Sid    = "NovaMartServiceParameterAccess"
        Effect = "Allow"

        Action = [
          "ssm:GetParameter"
        ]

        Resource = "arn:aws:ssm:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:parameter/novamart/dev/*-config"
      }
    ]
  })
}
