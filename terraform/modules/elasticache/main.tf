
# ======================================================
# ElastiCache Subnet Group

resource "aws_elasticache_subnet_group" "main" {
  name        = "novamart-elasticache-subnet-group"
  description = "Private subnet group for NovaMart Valkey"

  subnet_ids = var.private_subnet_ids

  tags = {
    Name        = "novamart-elasticache-subnet-group"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# Valkey Replication Group

resource "aws_elasticache_replication_group" "main" {
  replication_group_id = "novamart-valkey"
  description          = "NovaMart Valkey Cache"

  engine    = "valkey"
  node_type = var.node_type
  port      = 6379

  num_cache_clusters = 1

  subnet_group_name  = aws_elasticache_subnet_group.main.name
  security_group_ids = [var.elasticache_security_group_id]

  # Encryption Configuration
  at_rest_encryption_enabled = true
  transit_encryption_enabled = false

  automatic_failover_enabled = false
  multi_az_enabled           = false

  apply_immediately = true

  tags = {
    Name        = "novamart-valkey"
    Project     = "NovaMart"
    Environment = "dev"
  }
}
