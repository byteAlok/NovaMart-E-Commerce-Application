
# ======================================================
# Frontend Bucket

variable "frontend_bucket_name" {
  description = "Name of NovaMart frontend S3 bucket"
  type        = string
  default     = "novamart-frontend-app"
}

# ------------------------------------------------------
# Backend Bucket

variable "backend_bucket_name" {
  description = "Name of NovaMart backend files S3 bucket"
  type        = string
  default     = "novamart-backend-files"
}
