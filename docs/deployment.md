# MetroCore Deployment Guide

## Local Docker Compose

```bash
cp .env.example .env
docker compose up --build
```

Frontend: `http://localhost:3002`

Backend: `http://localhost:5001`

## Local Observability

```bash
cd monitoring
docker compose -f docker-compose.observability.yml up
```

Prometheus: `http://localhost:9090`

Grafana: `http://localhost:3003`

## Kubernetes

Build and push images, then edit `k8s/overlays/production/kustomization.yaml` with the registry URLs:

```bash
kubectl apply -k k8s/overlays/production
kubectl -n metrocore rollout status deployment/metrocore-backend
kubectl -n metrocore rollout status deployment/metrocore-frontend
```

The backend expects Vault Agent to inject:

- `/vault/secrets/jwt_secret`
- `/vault/secrets/database_url`

For production, use the Terraform RDS endpoint inside the Vault `database_url` secret. The sample in-cluster PostgreSQL StatefulSet is only included in `k8s/overlays/local`.

## Terraform

```bash
cd infra/terraform
terraform init
terraform plan -var='db_password=<secret>'
terraform apply -var='db_password=<secret>'
```

After EKS is available:

```bash
aws eks update-kubeconfig --region ap-south-1 --name metrocore-production-eks
```

## CI/CD

`Jenkinsfile` runs:

- backend install/build/Prisma validate
- frontend install/lint/build
- Docker image builds
- image push and Kubernetes rollout on `main` or `master`

Required Jenkins credentials:

- `metrocore-container-registry`
- `metrocore-kubeconfig`
