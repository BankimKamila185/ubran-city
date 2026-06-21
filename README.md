# MetroCore

MetroCore is a full-stack urban infrastructure command console with a Next.js frontend, Express/Prisma backend, PostgreSQL persistence, JWT authentication, structured logs, and Prometheus metrics.

## Local Development

```bash
cp .env.example .env
docker compose up --build
```

## Operations Assets

- CI/CD: `Jenkinsfile`
- Terraform: `infra/terraform/`
- Kubernetes: `k8s/`
- Monitoring: `monitoring/`
- Centralized logging: `logging/`
- Vault: `vault/`
- Docs: `docs/`

See `docs/deployment.md`, `docs/architecture.md`, and `docs/disaster-recovery.md` for deployment and operations guidance.
