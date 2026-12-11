
# ======================================================
# FRONTEND S3 BUCKET CONFIGURATION

variable "frontend_bucket_name" {
  description = "NovaMart frontend S3 bucket name"
  type        = string
}

# ======================================================
# BACKEND S3 BUCKET CONFIGURATION

variable "backend_bucket_name" {
  description = "NovaMart backend files S3 bucket name"
  type        = string
}
