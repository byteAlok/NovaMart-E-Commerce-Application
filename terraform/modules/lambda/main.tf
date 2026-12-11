
# ======================================================
# Lambda Function Packages

data "archive_file" "lambda" {
  for_each = toset(var.lambda_services)

  type        = "zip"
  output_path = "${path.root}/.terraform/${each.key}.zip"

  source {
    content  = file("${path.root}/dummy-functions/${each.key}/src/lambda.js")
    filename = "src/lambda.js"
  }
}

# ======================================================
# Custom Environment Wrapper Layer

resource "aws_lambda_layer_version" "env_wrapper" {
  layer_name = "env-wrapper-layer"

  filename         = "${path.root}/env-wrapper-layer.zip"
  source_code_hash = filebase64sha256("${path.root}/env-wrapper-layer.zip")

  compatible_runtimes = ["nodejs22.x"]
}

# ======================================================
# AWS Parameters and Secrets Lambda Extension

data "aws_ssm_parameter" "extension_layer" {
  name = "/aws/service/aws-parameters-and-secrets-lambda-extension/x86/latest"
}

# ======================================================
# Lambda Functions

resource "aws_lambda_function" "main" {
  for_each = toset(var.lambda_services)

  function_name = "backend-${each.key}-service"

  role    = var.lambda_role_arn
  runtime = "nodejs22.x"
  handler = "src/lambda.handler"

  filename         = data.archive_file.lambda[each.key].output_path
  source_code_hash = data.archive_file.lambda[each.key].output_base64sha256

  architectures = ["x86_64"]

  timeout     = 30
  memory_size = 512

  # ======================================================
  # VPC Configuration

  vpc_config {
    subnet_ids         = var.private_subnet_ids
    security_group_ids = [var.lambda_security_group_id]
  }

  # ======================================================
  # Lambda Layers

  layers = [
    aws_lambda_layer_version.env_wrapper.arn,
    data.aws_ssm_parameter.extension_layer.value
  ]

  # ======================================================
  # Environment Variables

  environment {
    variables = {
      # Shared Secrets Manager Secret
      SECRET_NAME = "novamart/dev/config"

      # Service-Specific Parameter Store Parameter
      PARAM_NAME = "/novamart/dev/${each.key}-config"

      # Shared Environment Wrapper
      AWS_LAMBDA_EXEC_WRAPPER = "/opt/bin/wrapper.sh"
    }
  }

  # ======================================================
  # Resource Tags

  tags = {
    Name        = "backend-${each.key}-service"
    Project     = "NovaMart"
    Environment = "dev"
  }

  # ======================================================
  # Ignore Future Lambda Code Changes

  lifecycle {
    ignore_changes = [
      filename,
      source_code_hash
    ]
  }
}
