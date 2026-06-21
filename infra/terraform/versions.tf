terraform {
  required_version = ">= 1.6.0"

  # Production configuration should store Terraform state remotely in S3 with DynamoDB locking.
  # backend "s3" {
  #   bucket         = "metrocore-terraform-state"
  #   key            = "production/terraform.tfstate"
  #   region         = "ap-south-1"
  #   dynamodb_table = "metrocore-terraform-locks"
  #   encrypt        = true
  # }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}
