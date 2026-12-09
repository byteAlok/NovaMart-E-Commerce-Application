
# ======================================================
# 1. VPC Module

module "vpc" {
  source = "./modules/vpc"

  vpc_name = "novamart-dev-vpc"
  vpc_cidr = "10.0.0.0/16"

  availability_zones = [
    "us-west-2a",
    "us-west-2b"
  ]

  private_subnet_cidrs = [
    "10.0.11.0/24",
    "10.0.12.0/24"
  ]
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
# 8. Lambda Services
# Only existing source directories are included

locals {
  lambda_services = [
    "auth",
    "products"
  ]
}

# ======================================================
# 9. Lambda Module

module "lambda" {
  source = "./modules/lambda"

  lambda_services = local.lambda_services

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
# Frontend Distribution

module "cloudfront" {
  source = "./modules/cloudfront"

  frontend_bucket_name = module.s3.frontend_bucket_id

  depends_on = [
    module.s3
  ]
}

# ======================================================
# 11. CloudFront Cache Invalidation Module
# S3 EventBridge -> Lambda -> CloudFront

module "cache_invalidation" {
  source = "./modules/cache-invalidation"

  frontend_bucket_name = module.s3.frontend_bucket_id

  cloudfront_distribution_id = (
    module.cloudfront.distribution_id
  )

  cloudfront_distribution_arn = (
    module.cloudfront.distribution_arn
  )

  depends_on = [
    module.s3,
    module.cloudfront
  ]
}
