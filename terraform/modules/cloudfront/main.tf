
# ======================================================
# FRONTEND S3 BUCKET LOOKUP

data "aws_s3_bucket" "frontend" {
  bucket = var.frontend_bucket_name
}

# ======================================================
# BACKEND S3 BUCKET LOOKUP

data "aws_s3_bucket" "backend" {
  bucket = var.backend_bucket_name
}

# ======================================================
# FRONTEND CLOUDFRONT ORIGIN ACCESS CONTROL

resource "aws_cloudfront_origin_access_control" "frontend" {
  name                              = "novamart-frontend-oac"
  description                       = "OAC for NovaMart frontend S3 bucket"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# ======================================================
# BACKEND CLOUDFRONT ORIGIN ACCESS CONTROL

resource "aws_cloudfront_origin_access_control" "backend" {
  name                              = "novamart-backend-oac"
  description                       = "OAC for NovaMart backend S3 bucket"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# ======================================================
# FRONTEND CLOUDFRONT DISTRIBUTION

resource "aws_cloudfront_distribution" "frontend" {
  enabled             = true
  comment             = "NovaMart Frontend Distribution"
  default_root_object = "index.html"
  price_class         = "PriceClass_100"
  is_ipv6_enabled     = true

  # ------------------------------------------------------
  # Frontend S3 Origin

  origin {
    domain_name              = data.aws_s3_bucket.frontend.bucket_regional_domain_name
    origin_id                = "novamart-frontend-s3-origin"
    origin_access_control_id = aws_cloudfront_origin_access_control.frontend.id
  }

  # ------------------------------------------------------
  # Default Cache Behavior

  default_cache_behavior {
    target_origin_id       = "novamart-frontend-s3-origin"
    viewer_protocol_policy = "redirect-to-https"

    allowed_methods = [
      "GET",
      "HEAD",
      "OPTIONS"
    ]

    cached_methods = [
      "GET",
      "HEAD"
    ]

    compress        = true
    cache_policy_id = "658327ea-f89d-4fab-a63d-7e88639e58f6"
  }

  # ------------------------------------------------------
  # SPA Routing Error Responses

  custom_error_response {
    error_code            = 403
    response_code         = 200
    response_page_path    = "/index.html"
    error_caching_min_ttl = 0
  }

  custom_error_response {
    error_code            = 404
    response_code         = 200
    response_page_path    = "/index.html"
    error_caching_min_ttl = 0
  }

  # ------------------------------------------------------
  # Distribution Restrictions

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  # ------------------------------------------------------
  # SSL Configuration

  viewer_certificate {
    cloudfront_default_certificate = true
  }

  # ------------------------------------------------------
  # Resource Tags

  tags = {
    Name        = "novamart-frontend-cloudfront"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# BACKEND CLOUDFRONT DISTRIBUTION

resource "aws_cloudfront_distribution" "backend" {
  enabled         = true
  comment         = "NovaMart Backend Assets Distribution"
  price_class     = "PriceClass_100"
  is_ipv6_enabled = true

  # ------------------------------------------------------
  # Backend S3 Origin

  origin {
    domain_name              = data.aws_s3_bucket.backend.bucket_regional_domain_name
    origin_id                = "novamart-backend-s3-origin"
    origin_access_control_id = aws_cloudfront_origin_access_control.backend.id
  }

  # ------------------------------------------------------
  # Default Cache Behavior

  default_cache_behavior {
    target_origin_id       = "novamart-backend-s3-origin"
    viewer_protocol_policy = "redirect-to-https"

    allowed_methods = [
      "GET",
      "HEAD",
      "OPTIONS"
    ]

    cached_methods = [
      "GET",
      "HEAD"
    ]

    compress        = true
    cache_policy_id = "658327ea-f89d-4fab-a63d-7e88639e58f6"
  }

  # ------------------------------------------------------
  # Distribution Restrictions

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  # ------------------------------------------------------
  # SSL Configuration

  viewer_certificate {
    cloudfront_default_certificate = true
  }

  # ------------------------------------------------------
  # Resource Tags

  tags = {
    Name        = "novamart-backend-cloudfront"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# FRONTEND S3 BUCKET POLICY DOCUMENT
# Allow Frontend CloudFront OAC Read Access

data "aws_iam_policy_document" "frontend_cloudfront" {
  statement {
    sid    = "AllowFrontendCloudFrontReadAccess"
    effect = "Allow"

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    actions = [
      "s3:GetObject"
    ]

    resources = [
      "${data.aws_s3_bucket.frontend.arn}/*"
    ]

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"

      values = [
        aws_cloudfront_distribution.frontend.arn
      ]
    }
  }
}

# ======================================================
# FRONTEND S3 BUCKET POLICY

resource "aws_s3_bucket_policy" "frontend" {
  bucket = data.aws_s3_bucket.frontend.id
  policy = data.aws_iam_policy_document.frontend_cloudfront.json
}
