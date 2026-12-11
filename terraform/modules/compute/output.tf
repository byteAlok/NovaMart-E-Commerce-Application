
# ======================================================
# EC2 Outputs

output "instance_id" {
  description = "NovaMart SSM EC2 Instance ID"
  value       = aws_instance.main.id
}

output "instance_private_ip" {
  description = "Private IP of EC2"
  value       = aws_instance.main.private_ip
}

output "instance_public_ip" {
  description = "Public IP of EC2"
  value       = aws_instance.main.public_ip
}

output "instance_arn" {
  description = "EC2 Instance ARN"
  value       = aws_instance.main.arn
}

# ======================================================
# IAM Outputs

output "iam_role_name" {
  description = "EC2 IAM Role Name"
  value       = aws_iam_role.ssm.name
}

output "iam_role_arn" {
  description = "EC2 IAM Role ARN"
  value       = aws_iam_role.ssm.arn
}
