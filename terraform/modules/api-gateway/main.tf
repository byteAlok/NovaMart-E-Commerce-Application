
# ============================================================
# NovaMart API Gateway - HTTP API

resource "aws_apigatewayv2_api" "main" {
  name          = "novamart-api"
  protocol_type = "HTTP"

  description = "NovaMart Microservices API Gateway"

  tags = {
    Name        = "novamart-api"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ============================================================
# Lambda Integrations
# One Integration per Microservice Lambda

resource "aws_apigatewayv2_integration" "lambda" {
  for_each = var.lambda_function_arns

  api_id = aws_apigatewayv2_api.main.id

  integration_type   = "AWS_PROXY"
  integration_method = "POST"
  integration_uri    = each.value

  payload_format_version = "2.0"

  description = "Integration for ${each.key} Lambda service"
}

# ============================================================
# API Gateway Routes
# Each Route Connects to Its Respective Lambda

locals {
  routes = {
    # AUTH SERVICE
    auth_base = {
      route_key = "ANY /api/v1/auth"
      service   = "auth"
    }

    auth_proxy = {
      route_key = "ANY /api/v1/auth/{proxy+}"
      service   = "auth"
    }

    # USER PROFILE SERVICE
    profile_base = {
      route_key = "ANY /api/v1/profile"
      service   = "user-profile"
    }

    profile_proxy = {
      route_key = "ANY /api/v1/profile/{proxy+}"
      service   = "user-profile"
    }

    addresses_base = {
      route_key = "ANY /api/v1/addresses"
      service   = "user-profile"
    }

    addresses_proxy = {
      route_key = "ANY /api/v1/addresses/{proxy+}"
      service   = "user-profile"
    }

    # SELLER PROFILE SERVICE
    seller_base = {
      route_key = "ANY /api/v1/seller"
      service   = "seller-profile"
    }

    seller_proxy = {
      route_key = "ANY /api/v1/seller/{proxy+}"
      service   = "seller-profile"
    }

    # PRODUCT SERVICE
    products_base = {
      route_key = "ANY /api/v1/products"
      service   = "product"
    }

    products_proxy = {
      route_key = "ANY /api/v1/products/{proxy+}"
      service   = "product"
    }

    categories_base = {
      route_key = "ANY /api/v1/categories"
      service   = "product"
    }

    categories_proxy = {
      route_key = "ANY /api/v1/categories/{proxy+}"
      service   = "product"
    }

    # CART SERVICE
    cart_base = {
      route_key = "ANY /api/v1/cart"
      service   = "cart"
    }

    cart_proxy = {
      route_key = "ANY /api/v1/cart/{proxy+}"
      service   = "cart"
    }

    # CHECKOUT SERVICE
    checkout_base = {
      route_key = "ANY /api/v1/checkout"
      service   = "checkout"
    }

    checkout_proxy = {
      route_key = "ANY /api/v1/checkout/{proxy+}"
      service   = "checkout"
    }

    # PAYMENT SERVICE
    payments_base = {
      route_key = "ANY /api/v1/payments"
      service   = "payment"
    }

    payments_proxy = {
      route_key = "ANY /api/v1/payments/{proxy+}"
      service   = "payment"
    }

    # ORDER HISTORY SERVICE
    order_history_base = {
      route_key = "ANY /api/v1/order-history"
      service   = "order-history"
    }

    order_history_proxy = {
      route_key = "ANY /api/v1/order-history/{proxy+}"
      service   = "order-history"
    }

    # NOTIFICATION SERVICE
    notifications_base = {
      route_key = "ANY /api/v1/notifications"
      service   = "notification"
    }

    notifications_proxy = {
      route_key = "ANY /api/v1/notifications/{proxy+}"
      service   = "notification"
    }
  }
}

# ============================================================
# Create API Gateway Routes

resource "aws_apigatewayv2_route" "main" {
  for_each = local.routes

  api_id = aws_apigatewayv2_api.main.id

  route_key = each.value.route_key

  target = "integrations/${aws_apigatewayv2_integration.lambda[each.value.service].id}"

  authorization_type = "NONE"
}

# ============================================================
# Allow API Gateway to Invoke Lambda Functions

resource "aws_lambda_permission" "apigateway" {
  for_each = var.lambda_function_arns

  statement_id = "AllowAPIGatewayInvoke-${each.key}"

  action        = "lambda:InvokeFunction"
  function_name = each.value
  principal     = "apigateway.amazonaws.com"

  source_arn = "${aws_apigatewayv2_api.main.execution_arn}/*/*/*"
}

# ============================================================
# API Gateway Stage

resource "aws_apigatewayv2_stage" "dev" {
  api_id = aws_apigatewayv2_api.main.id

  # name        = "dev"
  name        = "$default"
  auto_deploy = true

  tags = {
    Name        = "novamart-api-dev"
    Project     = "NovaMart"
    Environment = "dev"
  }
}
