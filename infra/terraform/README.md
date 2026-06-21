# MetroCore Terraform

This Terraform stack provisions a production baseline:

- VPC with public and private subnets
- EKS cluster and managed node group
- ECR repositories for backend and frontend images
- Encrypted PostgreSQL RDS instance with backups

## Usage

```bash
cd infra/terraform
terraform init
terraform plan -var='db_password=<provide-from-secret-store>'
terraform apply -var='db_password=<provide-from-secret-store>'
```

After provisioning, configure `kubectl`:

```bash
aws eks update-kubeconfig --region ap-south-1 --name metrocore-production-eks
```

For production, store Terraform state in a remote encrypted backend such as S3 with DynamoDB locking.
