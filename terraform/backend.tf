
terraform {
  backend "s3" {
    bucket       = "novamart-terraform-state-alok7890"
    key          = "dev/terraform.tfstate"
    region       = "us-west-2"
    encrypt      = true
    use_lockfile = true
  }
}