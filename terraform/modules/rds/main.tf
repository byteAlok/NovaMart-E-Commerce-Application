# ======================================================
# PostgreSQL DB Subnet Group

resource "aws_db_subnet_group" "postgres" {
  name        = "novamart-postgres-subnet-group"
  description = "Private Subnet Group for NovaMart PostgreSQL"

  subnet_ids = var.private_subnet_ids

  tags = {
    Name        = "novamart-postgres-subnet-group"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# PostgreSQL RDS Instance

resource "aws_db_instance" "postgres" {
  identifier = "novamart-postgres-dev"

  engine         = "postgres"
  instance_class = var.instance_class

  allocated_storage     = 20
  max_allocated_storage = 100
  storage_type          = "gp3"
  storage_encrypted     = true

  db_name  = var.db_name
  username = var.db_username
  password = var.db_password

  port = 5432

  # Network Configuration

  db_subnet_group_name   = aws_db_subnet_group.postgres.name
  vpc_security_group_ids = [var.postgres_security_group_id]
  publicly_accessible    = false

  # Availability & Backup Configuration

  multi_az                   = false
  backup_retention_period    = 1
  auto_minor_version_upgrade = true

  # Development Configuration

  deletion_protection = false
  skip_final_snapshot = true
  apply_immediately   = true

  # Resource Tags

  tags = {
    Name        = "novamart-postgres-dev"
    Project     = "NovaMart"
    Environment = "dev"
  }
}
