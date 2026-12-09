
# ======================================================
# DocumentDB Cluster Outputs

output "cluster_id" {
  description = "DocumentDB cluster identifier"
  value       = aws_docdb_cluster.main.id
}

output "cluster_arn" {
  description = "DocumentDB cluster ARN"
  value       = aws_docdb_cluster.main.arn
}

output "cluster_endpoint" {
  description = "DocumentDB cluster endpoint"
  value       = aws_docdb_cluster.main.endpoint
}

output "reader_endpoint" {
  description = "DocumentDB reader endpoint"
  value       = aws_docdb_cluster.main.reader_endpoint
}

output "cluster_port" {
  description = "DocumentDB port"
  value       = aws_docdb_cluster.main.port
}

# ======================================================
# DocumentDB Instance Outputs

output "instance_id" {
  description = "DocumentDB instance identifier"
  value       = aws_docdb_cluster_instance.main.id
}

output "instance_endpoint" {
  description = "DocumentDB instance endpoint"
  value       = aws_docdb_cluster_instance.main.endpoint
}
