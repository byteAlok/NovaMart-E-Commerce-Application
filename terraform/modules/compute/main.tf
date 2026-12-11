
# ======================================================
# Amazon Linux 2023 AMI

data "aws_ami" "amazon_linux" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-2023.*-x86_64"]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

# ======================================================
# EC2 IAM Role

resource "aws_iam_role" "ssm" {
  name = "novamart-ssm-ec2-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"

    Statement = [{
      Effect = "Allow"

      Principal = {
        Service = "ec2.amazonaws.com"
      }

      Action = "sts:AssumeRole"
    }]
  })

  tags = {
    Name        = "novamart-ssm-ec2-role"
    Project     = "NovaMart"
    Environment = "dev"
  }
}

# ======================================================
# SSM Managed Instance Permissions

resource "aws_iam_role_policy_attachment" "ssm" {
  role       = aws_iam_role.ssm.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

# ======================================================
# EC2 Instance Profile

resource "aws_iam_instance_profile" "ssm" {
  name = "novamart-ssm-ec2-profile"
  role = aws_iam_role.ssm.name
}

# ======================================================
# EC2 Instance - Public Subnet

resource "aws_instance" "main" {
  ami           = data.aws_ami.amazon_linux.id
  instance_type = var.instance_type

  subnet_id = var.public_subnet_ids[0]

  vpc_security_group_ids = [
    var.ec2_security_group_id
  ]

  associate_public_ip_address = true

  iam_instance_profile = aws_iam_instance_profile.ssm.name

  root_block_device {
    volume_size           = 8
    volume_type           = "gp3"
    encrypted             = true
    delete_on_termination = true
  }

  metadata_options {
    http_endpoint = "enabled"
    http_tokens   = "required"
  }

  tags = {
    Name        = "novamart-ssm-ec2"
    Project     = "NovaMart"
    Environment = "dev"
  }

  depends_on = [
    aws_iam_role_policy_attachment.ssm
  ]
}
