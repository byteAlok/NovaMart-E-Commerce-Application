
# ======================================================
# Existing Frontend S3 Bucket Lookup

data "aws_s3_bucket" "frontend" {
  bucket = var.frontend_bucket_name
}

# ======================================================
# Lambda Deployment Package

data "archive_file" "invalidation" {
  type        = "zip"
  source_dir  = "${path.module}/src"
  output_path = "${path.root}/.terraform/cloudfront-invalidation.zip"

  excludes = [
    "package-lock.json"
  ]
}

# ======================================================
# Lambda IAM Execution Role

resource "aws_iam_role" "invalidation" {
  name = "novamart-cloudfront-invalidation-role"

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
    Name        = "novamart-cloudfront-invalidation-role"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# Lambda CloudWatch Logs Permissions

resource "aws_iam_role_policy_attachment" "invalidation_logs" {
  role       = aws_iam_role.invalidation.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

# ======================================================
# CloudFront Invalidation IAM Policy

resource "aws_iam_role_policy" "cloudfront_invalidation" {
  name = "novamart-cloudfront-invalidation-policy"
  role = aws_iam_role.invalidation.id

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [
      {
        Effect = "Allow"

        Action = [
          "cloudfront:CreateInvalidation"
        ]

        Resource = var.cloudfront_distribution_arn
      }
    ]
  })
}

# ======================================================
# CloudFront Invalidation Lambda

resource "aws_lambda_function" "invalidation" {
  function_name = "novamart-cloudfront-invalidation"

  role    = aws_iam_role.invalidation.arn
  runtime = "nodejs22.x"
  handler = "index.handler"

  filename         = data.archive_file.invalidation.output_path
  source_code_hash = data.archive_file.invalidation.output_base64sha256

  timeout     = 30
  memory_size = 256

  environment {
    variables = {
      DISTRIBUTION_ID = var.cloudfront_distribution_id
    }
  }

  tags = {
    Name        = "novamart-cloudfront-invalidation"
    Project     = "NovaMart"
    Environment = "dev"
  }

  depends_on = [
    aws_iam_role_policy_attachment.invalidation_logs,
    aws_iam_role_policy.cloudfront_invalidation
  ]
}

# ======================================================
# S3 EventBridge Notifications

resource "aws_s3_bucket_notification" "frontend" {
  bucket      = data.aws_s3_bucket.frontend.id
  eventbridge = true
}

# ======================================================
# EventBridge Rule - All Frontend Object Changes

resource "aws_cloudwatch_event_rule" "frontend_update" {
  name        = "novamart-frontend-object-changes"
  description = "Trigger CloudFront invalidation on frontend S3 object changes"

  event_pattern = jsonencode({
    source = [
      "aws.s3"
    ]

    "detail-type" = [
      "Object Created",
      "Object Deleted"
    ]

    detail = {
      bucket = {
        name = [
          var.frontend_bucket_name
        ]
      }
    }
  })

  tags = {
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# EventBridge Target - Invalidation Lambda

resource "aws_cloudwatch_event_target" "invalidation" {
  rule      = aws_cloudwatch_event_rule.frontend_update.name
  target_id = "novamart-cloudfront-invalidation"
  arn       = aws_lambda_function.invalidation.arn
}

# ======================================================
# Allow EventBridge to Invoke Lambda

resource "aws_lambda_permission" "eventbridge" {
  statement_id  = "AllowEventBridgeInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.invalidation.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.frontend_update.arn
}
