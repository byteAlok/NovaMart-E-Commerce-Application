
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
# PUBLIC SUBNETS

resource "aws_subnet" "public" {
  count = length(var.public_subnet_cidrs)

  vpc_id                  = aws_vpc.main.id
  cidr_block              = var.public_subnet_cidrs[count.index]
  availability_zone       = var.availability_zones[count.index]
  map_public_ip_on_launch = true

  tags = {
    Name        = "${var.vpc_name}-public-subnet-${count.index + 1}"
    Project     = "NovaMart"
    Environment = "dev"
    Type        = "Public"
  }
}

# ======================================================
# PRIVATE SUBNETS

resource "aws_subnet" "private" {
  count = length(var.private_subnet_cidrs)

  vpc_id                  = aws_vpc.main.id
  cidr_block              = var.private_subnet_cidrs[count.index]
  availability_zone       = var.availability_zones[count.index]
  map_public_ip_on_launch = false

  tags = {
    Name        = "${var.vpc_name}-private-subnet-${count.index + 1}"
    Project     = "NovaMart"
    Environment = "dev"
    Type        = "Private"
  }
}

# ======================================================
# INTERNET GATEWAY

resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id

  tags = {
    Name        = "${var.vpc_name}-igw"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# ELASTIC IP FOR NAT GATEWAY

resource "aws_eip" "nat" {
  domain = "vpc"

  tags = {
    Name        = "${var.vpc_name}-nat-eip"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# NAT GATEWAY - PUBLIC SUBNET

resource "aws_nat_gateway" "main" {
  allocation_id = aws_eip.nat.id

  # NAT Gateway must be placed in a PUBLIC subnet
  subnet_id = aws_subnet.public[0].id

  tags = {
    Name        = "${var.vpc_name}-nat-gateway"
    Project     = "NovaMart"
    Environment = "dev"
  }

  # Ensure Internet Gateway route is ready
  depends_on = [
    aws_route.public_internet
  ]
}

# ======================================================
# PUBLIC ROUTE TABLE

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id

  tags = {
    Name        = "${var.vpc_name}-public-rt"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# PUBLIC INTERNET ROUTE

resource "aws_route" "public_internet" {
  route_table_id         = aws_route_table.public.id
  destination_cidr_block = "0.0.0.0/0"
  gateway_id             = aws_internet_gateway.main.id
}

# ======================================================
# PUBLIC SUBNET ROUTE TABLE ASSOCIATIONS

resource "aws_route_table_association" "public" {
  count = length(aws_subnet.public)

  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# ======================================================
# PRIVATE ROUTE TABLE

resource "aws_route_table" "private" {
  vpc_id = aws_vpc.main.id

  tags = {
    Name        = "${var.vpc_name}-private-rt"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# PRIVATE SUBNET ROUTE TABLE ASSOCIATIONS

resource "aws_route_table_association" "private" {
  count = length(aws_subnet.private)

  subnet_id      = aws_subnet.private[count.index].id
  route_table_id = aws_route_table.private.id
}

# ======================================================
# PRIVATE ROUTE - OUTBOUND INTERNET THROUGH NAT

resource "aws_route" "private_nat" {
  route_table_id         = aws_route_table.private.id
  destination_cidr_block = "0.0.0.0/0"
  nat_gateway_id         = aws_nat_gateway.main.id
}

# ======================================================
# S3 GATEWAY VPC ENDPOINT

resource "aws_vpc_endpoint" "s3" {
  vpc_id            = aws_vpc.main.id
  service_name      = "com.amazonaws.${var.aws_region}.s3"
  vpc_endpoint_type = "Gateway"

  route_table_ids = [
    aws_route_table.private.id
  ]

  tags = {
    Name        = "${var.vpc_name}-s3-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# SSM INTERFACE VPC ENDPOINT

resource "aws_vpc_endpoint" "ssm" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.ssm"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.endpoints.id]
  private_dns_enabled = true

  tags = {
    Name        = "${var.vpc_name}-ssm-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# SSM MESSAGES INTERFACE VPC ENDPOINT

resource "aws_vpc_endpoint" "ssmmessages" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.ssmmessages"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.endpoints.id]
  private_dns_enabled = true

  tags = {
    Name        = "${var.vpc_name}-ssmmessages-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# EC2 MESSAGES INTERFACE VPC ENDPOINT

resource "aws_vpc_endpoint" "ec2messages" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.ec2messages"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.endpoints.id]
  private_dns_enabled = true

  tags = {
    Name        = "${var.vpc_name}-ec2messages-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# SECRETS MANAGER INTERFACE VPC ENDPOINT

resource "aws_vpc_endpoint" "secretsmanager" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.secretsmanager"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.endpoints.id]
  private_dns_enabled = true

  tags = {
    Name        = "${var.vpc_name}-secretsmanager-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# CLOUDWATCH LOGS INTERFACE VPC ENDPOINT

resource "aws_vpc_endpoint" "logs" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.logs"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.endpoints.id]
  private_dns_enabled = true

  tags = {
    Name        = "${var.vpc_name}-logs-endpoint"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# SECURITY GROUP - LAMBDA

resource "aws_security_group" "lambda" {
  name        = "${var.vpc_name}-lambda-sg"
  description = "Security Group for NovaMart Lambda Microservices"
  vpc_id      = aws_vpc.main.id

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "${var.vpc_name}-lambda-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# SECURITY GROUP - DOCUMENTDB

resource "aws_security_group" "documentdb" {
  name        = "${var.vpc_name}-documentdb-sg"
  description = "Security Group for NovaMart DocumentDB"
  vpc_id      = aws_vpc.main.id

  ingress {
    from_port = 27017
    to_port   = 27017
    protocol  = "tcp"
    security_groups = [
      aws_security_group.lambda.id,
      aws_security_group.ec2.id
    ]
    description = "Allow DocumentDB access from Lambda and EC2"
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "${var.vpc_name}-documentdb-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# SECURITY GROUP - EC2

resource "aws_security_group" "ec2" {
  name        = "${var.vpc_name}-ec2-sg"
  description = "Security Group for NovaMart EC2 Instance"
  vpc_id      = aws_vpc.main.id

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "${var.vpc_name}-ec2-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# SECURITY GROUP - VPC ENDPOINTS

resource "aws_security_group" "endpoints" {
  name        = "${var.vpc_name}-endpoints-sg"
  description = "Security Group for NovaMart VPC Endpoints"
  vpc_id      = aws_vpc.main.id

  ingress {
    from_port = 443
    to_port   = 443
    protocol  = "tcp"

    security_groups = [
      aws_security_group.ec2.id,
      aws_security_group.lambda.id
    ]

    description = "Allow HTTPS access from NovaMart EC2 and Lambda"
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "${var.vpc_name}-endpoints-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# SECURITY GROUP - POSTGRESQL

resource "aws_security_group" "postgres" {
  name        = "${var.vpc_name}-postgres-sg"
  description = "Security Group for NovaMart PostgreSQL Database"
  vpc_id      = aws_vpc.main.id

  ingress {
    from_port = 5432
    to_port   = 5432
    protocol  = "tcp"
    security_groups = [
      aws_security_group.lambda.id,
      aws_security_group.ec2.id
    ]
    description = "Allow PostgreSQL access from Lambda and EC2"
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "${var.vpc_name}-postgres-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# SECURITY GROUP - ELASTICACHE

resource "aws_security_group" "elasticache" {
  name        = "${var.vpc_name}-elasticache-sg"
  description = "Security Group for NovaMart ElastiCache"
  vpc_id      = aws_vpc.main.id

  ingress {
    from_port = 6379
    to_port   = 6379
    protocol  = "tcp"
    security_groups = [
      aws_security_group.lambda.id,
      aws_security_group.ec2.id
    ]
    description = "Allow Redis/Valkey access from Lambda and EC2"
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "${var.vpc_name}-elasticache-sg"
    Project     = "NovaMart"
    Environment = "dev"
  }
}
