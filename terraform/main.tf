
# ======================================================
# VPC MODULE

module "vpc" {
  source = "./modules/vpc"

  vpc_name   = var.vpc_name
  vpc_cidr   = var.vpc_cidr
  aws_region = var.aws_region

  availability_zones   = var.availability_zones
  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs
}

# ======================================================
# 2. RDS PostgreSQL Module

module "rds" {
  source = "./modules/rds"

  private_subnet_ids = module.vpc.private_subnet_ids

  postgres_security_group_id = (
    module.vpc.postgres_security_group_id
  )

  instance_class = var.rds_instance_class
  db_password    = var.rds_db_password

  depends_on = [
    module.vpc
  ]
}

# ======================================================
# 3. DocumentDB Module

module "documentdb" {
  source = "./modules/documentdb"

  private_subnet_ids = module.vpc.private_subnet_ids

  documentdb_security_group_id = (
    module.vpc.documentdb_security_group_id
  )

  db_username    = "novamart_admin"
  db_password    = var.documentdb_db_password
  instance_class = "db.t3.medium"

  depends_on = [
    module.vpc
  ]
}

# ======================================================
# 4. S3 Module
# Frontend and Backend Buckets

module "s3" {
  source = "./modules/s3"

  frontend_bucket_name = "novamart-frontend-app"
  backend_bucket_name  = "novamart-backend-files"
}

# ======================================================
# 5. Secrets Manager Module

module "secrets_manager" {
  source = "./modules/secrets-manager"
}

# ======================================================
# 6. Parameter Store Module


module "parameter_store" {
  source = "./modules/parameter-store"

  lambda_services = var.lambda_services
}


# ======================================================
# 7. IAM Module
# Shared Lambda Execution Role

module "iam" {
  source = "./modules/iam"

  depends_on = [
    module.s3,
    module.secrets_manager,
    module.parameter_store
  ]
}

# ======================================================
# 9. Lambda Module

module "lambda" {
  source = "./modules/lambda"

  lambda_services = var.lambda_services

  lambda_role_arn = module.iam.lambda_role_arn

  private_subnet_ids = module.vpc.private_subnet_ids

  lambda_security_group_id = (
    module.vpc.lambda_security_group_id
  )

  depends_on = [
    module.vpc,
    module.iam
  ]
}

# ======================================================
# 10. CloudFront Module
# Frontend & Backend Distribution

module "cloudfront" {
  source = "./modules/cloudfront"

  frontend_bucket_name = module.s3.frontend_bucket_id
  backend_bucket_name  = module.s3.backend_bucket_id

  depends_on = [
    module.s3
  ]
}

# ------------------------------------------------------
# Backend S3 Bucket Policy - Backend CloudFront Access

resource "aws_s3_bucket_policy" "backend" {
  bucket = module.s3.backend_bucket_id

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [
      {
        Sid    = "AllowBackendCloudFrontReadOnlyAccess"
        Effect = "Allow"

        Principal = {
          Service = "cloudfront.amazonaws.com"
        }

        Action = [
          "s3:GetObject"
        ]

        Resource = "${module.s3.backend_bucket_arn}/*"

        Condition = {
          StringEquals = {
            "AWS:SourceArn" = module.cloudfront.backend_distribution_arn
          }
        }
      }
    ]
  })
}

# ======================================================
# 11. CloudFront Cache Invalidation Module
# S3 EventBridge -> Lambda -> CloudFront

# module "cache_invalidation" {
#   source = "./modules/cache-invalidation"

#   frontend_bucket_name = module.s3.frontend_bucket_id

#   cloudfront_distribution_id = (
#     module.cloudfront.distribution_id
#   )

#   cloudfront_distribution_arn = (
#     module.cloudfront.distribution_arn
#   )

#   depends_on = [
#     module.s3,
#     module.cloudfront
#   ]
# }

# ======================================================
# Compute Module - SSM EC2

module "compute" {
  source = "./modules/compute"

  instance_type = "t3.micro"

  public_subnet_ids = module.vpc.public_subnet_ids

  ec2_security_group_id = module.vpc.ec2_security_group_id

  depends_on = [
    module.vpc
  ]
}

# ======================================================
# ElastiCache - Valkey

module "elasticache" {
  source = "./modules/elasticache"

  private_subnet_ids = module.vpc.private_subnet_ids

  elasticache_security_group_id = module.vpc.elasticache_security_group_id

  node_type = "cache.t3.micro"
}


# ============================================================
# API Gateway Module

module "api_gateway" {
  source = "./modules/api-gateway"

  lambda_function_arns = module.lambda.lambda_function_arns

  depends_on = [
    module.lambda
  ]
}
