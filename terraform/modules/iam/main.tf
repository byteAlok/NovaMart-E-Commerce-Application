
# ======================================================
# Existing Infrastructure Resource Lookup

data "aws_s3_bucket" "backend" {
  bucket = "novamart-backend-files"
}

data "aws_secretsmanager_secret" "main" {
  name = "novamart/dev/config"
}

data "aws_ssm_parameter" "main" {
  name = "/novamart/dev/config"
}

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

      # S3 Bucket Access
      {
        Effect = "Allow"
        Action = [
          "s3:ListBucket",
          "s3:GetBucketLocation"
        ]
        Resource = data.aws_s3_bucket.backend.arn
      },

      # S3 Object Access
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:PutObject",
          "s3:DeleteObject",
          "s3:AbortMultipartUpload"
        ]
        Resource = "${data.aws_s3_bucket.backend.arn}/*"
      },

      # Secrets Manager Access
      {
        Effect = "Allow"
        Action = [
          "secretsmanager:GetSecretValue",
          "secretsmanager:DescribeSecret"
        ]
        Resource = data.aws_secretsmanager_secret.main.arn
      },

      # Parameter Store Access
      {
        Effect = "Allow"
        Action = [
          "ssm:GetParameter"
        ]
        Resource = data.aws_ssm_parameter.main.arn
      }
    ]
  })
}
