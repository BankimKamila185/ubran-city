variable "aws_region" {
  description = "AWS region for MetroCore infrastructure."
  type        = string
  default     = "ap-south-1"
}

variable "environment" {
  description = "Deployment environment name."
  type        = string
  default     = "production"
}

variable "project_name" {
  description = "Name prefix used for all resources."
  type        = string
  default     = "metrocore"
}

variable "vpc_cidr" {
  description = "CIDR block for the application VPC."
  type        = string
  default     = "10.42.0.0/16"
}

variable "az_count" {
  description = "Number of availability zones to use."
  type        = number
  default     = 2
}

variable "db_name" {
  description = "PostgreSQL database name."
  type        = string
  default     = "metrocore"
}

variable "db_username" {
  description = "PostgreSQL admin username."
  type        = string
  default     = "metrocore_admin"
}

variable "db_password" {
  description = "PostgreSQL admin password. Provide through TF_VAR_db_password or a secrets manager."
  type        = string
  sensitive   = true
}

variable "node_instance_types" {
  description = "EKS managed node group instance types."
  type        = list(string)
  default     = ["t3.medium"]
}
