
# ======================================================
# Outputs

output "replication_group_id" {
  description = "Valkey Replication Group ID"
  value       = aws_elasticache_replication_group.main.id
}

output "primary_endpoint" {
  description = "Valkey Primary Endpoint"
  value       = aws_elasticache_replication_group.main.primary_endpoint_address
}

output "port" {
  description = "Valkey Port"
  value       = aws_elasticache_replication_group.main.port
}
