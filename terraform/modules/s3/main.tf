
# ======================================================
# S3 Bucket for NovaMart Frontend Application

resource "aws_s3_bucket" "frontend" {
  bucket = var.frontend_bucket_name

  tags = {
    Name        = var.frontend_bucket_name
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# S3 Bucket for NovaMart Backend Files

resource "aws_s3_bucket" "backend" {
  bucket = var.backend_bucket_name

  tags = {
    Name        = var.backend_bucket_name
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# Block Public Access for Frontend Bucket

resource "aws_s3_bucket_public_access_block" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# ======================================================
# Block Public Access for Backend Bucket

resource "aws_s3_bucket_public_access_block" "backend" {
  bucket = aws_s3_bucket.backend.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# ======================================================
# Enable Versioning for Frontend Bucket

resource "aws_s3_bucket_versioning" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  versioning_configuration {
    status = "Enabled"
  }
}

# ======================================================
# Enable Versioning for Backend Bucket

resource "aws_s3_bucket_versioning" "backend" {
  bucket = aws_s3_bucket.backend.id

  versioning_configuration {
    status = "Enabled"
  }
}
