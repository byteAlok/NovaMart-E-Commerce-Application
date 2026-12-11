
# ======================================================
# DocumentDB Cluster Parameter Group
# Disable TLS

resource "aws_docdb_cluster_parameter_group" "main" {
  name        = "novamart-documentdb-parameter-group"
  family      = "docdb8.0"
  description = "NovaMart DocumentDB parameter group with TLS disabled"

  parameter {
    name         = "tls"
    value        = "disabled"
    apply_method = "pending-reboot"
  }

  tags = {
    Name        = "novamart-documentdb-parameter-group"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# DocumentDB Subnet Group

resource "aws_docdb_subnet_group" "main" {
  name        = "novamart-documentdb-subnet-group"
  description = "Private Subnet Group for NovaMart DocumentDB"

  subnet_ids = var.private_subnet_ids

  tags = {
    Name        = "novamart-documentdb-subnet-group"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# DocumentDB Cluster

resource "aws_docdb_cluster" "main" {
  cluster_identifier = "novamart-documentdb-dev"

  engine = "docdb"
  port   = 27017

  master_username = var.db_username
  master_password = var.db_password

  db_subnet_group_name   = aws_docdb_subnet_group.main.name
  vpc_security_group_ids = [var.documentdb_security_group_id]

  # Disable TLS using custom parameter group
  db_cluster_parameter_group_name = aws_docdb_cluster_parameter_group.main.name

  storage_encrypted = true

  backup_retention_period = 1

  deletion_protection = false
  skip_final_snapshot = true
  apply_immediately   = true

  tags = {
    Name        = "novamart-documentdb-dev"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# DocumentDB Cluster Instance

resource "aws_docdb_cluster_instance" "main" {
  identifier         = "novamart-documentdb-instance"
  cluster_identifier = aws_docdb_cluster.main.id

  instance_class = var.instance_class

  apply_immediately = true

  tags = {
    Name        = "novamart-documentdb-instance"
    Project     = "NovaMart"
    Environment = "dev"
  }
}
