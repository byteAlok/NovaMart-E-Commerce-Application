
# ======================================================
# VPC Configuration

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

# ======================================================
# RDS PostgreSQL Configuration

rds_instance_class = "db.t3.micro"
rds_db_password    = "CHANGE_THIS_RDS_PASSWORD"

# ======================================================
# DocumentDB Configuration

documentdb_db_password = "CHANGE_THIS_DOCUMENTDB_PASSWORD"

# ======================================================
