
# ======================================================
# VPC

resource "aws_vpc" "main" {
  cidr_block = var.vpc_cidr

  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = {
    Name        = var.vpc_name
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# Subnets Private

resource "aws_subnet" "private" {
  count = length(var.private_subnet_cidrs)

  vpc_id                  = aws_vpc.main.id
  cidr_block              = var.private_subnet_cidrs[count.index]
  availability_zone       = var.availability_zones[count.index]
  map_public_ip_on_launch = false

  tags = {
    Name        = "novamart-private-subnet-${count.index + 1}"
    Project     = "NovaMart"
    Environment = "dev"
    Type        = "Private"
  }
}

# ======================================================
# Private Route Table

resource "aws_route_table" "private" {
  vpc_id = aws_vpc.main.id

  tags = {
    Name        = "novamart-private-rt"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# Associate Private Subnets with Private Route Table

resource "aws_route_table_association" "private" {
  count = length(aws_subnet.private)

  subnet_id      = aws_subnet.private[count.index].id
  route_table_id = aws_route_table.private.id
}


# ======================================================
# S3 Gateway VPC Endpoint

resource "aws_vpc_endpoint" "s3" {
  vpc_id            = aws_vpc.main.id
  service_name      = "com.amazonaws.us-west-2.s3"
  vpc_endpoint_type = "Gateway"

  route_table_ids = [
    aws_route_table.private.id
  ]

  tags = {
    Name        = "novamart-s3-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ------------------------------------------------------
# SSM Interface VPC Endpoint

resource "aws_vpc_endpoint" "ssm" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.us-west-2.ssm"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.endpoints.id]
  private_dns_enabled = true

  tags = {
    Name        = "novamart-ssm-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ------------------------------------------------------
# SSM Messages Interface VPC Endpoint

resource "aws_vpc_endpoint" "ssmmessages" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.us-west-2.ssmmessages"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.endpoints.id]
  private_dns_enabled = true

  tags = {
    Name        = "novamart-ssmmessages-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ------------------------------------------------------
# EC2 Messages Interface VPC Endpoint

resource "aws_vpc_endpoint" "ec2messages" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.us-west-2.ec2messages"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.endpoints.id]
  private_dns_enabled = true

  tags = {
    Name        = "novamart-ec2messages-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ------------------------------------------------------
# Secrets Manager Interface VPC Endpoint

resource "aws_vpc_endpoint" "secretsmanager" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.us-west-2.secretsmanager"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.endpoints.id]
  private_dns_enabled = true

  tags = {
    Name        = "novamart-secretsmanager-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ------------------------------------------------------
# Logs (CloudWatch) Interface VPC Endpoint

resource "aws_vpc_endpoint" "logs" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.us-west-2.logs"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.endpoints.id]
  private_dns_enabled = true

  tags = {
    Name        = "novamart-logs-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# Security Group for NovaMart Lambda Functions

resource "aws_security_group" "lambda" {
  name        = "novamart-lambda-sg"
  description = "Security Group for NovaMart Lambda Microservices"
  vpc_id      = aws_vpc.main.id

  # Allow outbound traffic
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "novamart-lambda-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ------------------------------------------------------
# Security Group for NovaMart DocumentDB

resource "aws_security_group" "documentdb" {
  name        = "novamart-documentdb-sg"
  description = "Security Group for NovaMart DocumentDB"
  vpc_id      = aws_vpc.main.id

  # Allow inbound traffic only from Lambda Security Group
  ingress {
    from_port       = 27017
    to_port         = 27017
    protocol        = "tcp"
    security_groups = [aws_security_group.lambda.id]
    description     = "Allow DocumentDB access from NovaMart Lambda"
  }

  # Allow outbound traffic
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "novamart-documentdb-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ------------------------------------------------------
# Security Group for NovaMart EC2 Instance

resource "aws_security_group" "ec2" {
  name        = "novamart-ec2-sg"
  description = "Security Group for NovaMart EC2 Instance"
  vpc_id      = aws_vpc.main.id

  # Allow outbound HTTPS traffic for SSM
  egress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
    description = "Allow HTTPS traffic for AWS SSM"
  }

  tags = {
    Name        = "novamart-ec2-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ------------------------------------------------------
# Security Group for NovaMart VPC Endpoints

resource "aws_security_group" "endpoints" {
  name        = "novamart-endpoints-sg"
  description = "Security Group for NovaMart VPC Endpoints"
  vpc_id      = aws_vpc.main.id

  # Allow inbound HTTPS traffic only from Lambda Security Group
  ingress {
    from_port       = 443
    to_port         = 443
    protocol        = "tcp"
    security_groups = [aws_security_group.lambda.id]
    description     = "Allow HTTPS access from NovaMart Lambda"
  }

  # Allow inbound HTTPS traffic only from EC2 Security Group
  ingress {
    from_port       = 443
    to_port         = 443
    protocol        = "tcp"
    security_groups = [aws_security_group.ec2.id]
    description     = "Allow HTTPS access from NovaMart EC2"
  }

  # Allow outbound traffic
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "novamart-endpoints-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ------------------------------------------------------
# Security Group for NovaMart PostgreSQL

resource "aws_security_group" "postgres" {
  name        = "novamart-postgres-sg"
  description = "Security Group for NovaMart PostgreSQL Database"
  vpc_id      = aws_vpc.main.id

  # Allow inbound PostgreSQL traffic only from Lambda Security Group
  ingress {
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.lambda.id]
    description     = "Allow PostgreSQL access from NovaMart Lambda"
  }

  # Allow outbound traffic
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "novamart-postgres-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ------------------------------------------------------
# Security Group for NovaMart ElastiCache (Redis/Valkey)

resource "aws_security_group" "elasticache" {
  name        = "novamart-elasticache-sg"
  description = "Security Group for NovaMart ElastiCache"
  vpc_id      = aws_vpc.main.id

  # Allow inbound Redis/Valkey traffic only from Lambda Security Group
  ingress {
    from_port       = 6379
    to_port         = 6379
    protocol        = "tcp"
    security_groups = [aws_security_group.lambda.id]
    description     = "Allow Redis/Valkey access from NovaMart Lambda"
  }

  # Allow outbound traffic
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "novamart-elasticache-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ------------------------------------------------------

