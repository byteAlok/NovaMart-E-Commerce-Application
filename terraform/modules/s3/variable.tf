
# ======================================================
# Frontend Bucket Name

variable "frontend_bucket_name" {
  description = "Name of NovaMart frontend S3 bucket"
  type        = string
}

# ======================================================
# Backend Bucket Name

variable "backend_bucket_name" {
  description = "Name of NovaMart backend files S3 bucket"
  type        = string
}
