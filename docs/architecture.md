# MetroCore Architecture

## Runtime View

```mermaid
flowchart LR
  User[Operator Browser] --> Ingress[Kubernetes Ingress]
  Ingress --> Frontend[Next.js Frontend]
  Frontend --> Backend[Express API]
  Backend --> Postgres[(PostgreSQL)]
  Backend --> Telemetry[Open-Meteo Telemetry APIs]
  Backend --> Metrics[/metrics]
  Prometheus[Prometheus] --> Metrics
  Grafana[Grafana] --> Prometheus
  Backend --> Logs[JSON stdout logs]
  Logs --> FluentBit[Fluent Bit]
  FluentBit --> Elasticsearch[(Elasticsearch)]
  Kibana[Kibana] --> Elasticsearch
  Vault[HashiCorp Vault] --> Backend
```

## Components

- Frontend: Next.js app serving the operator console.
- Backend: Express API, Prisma ORM, JWT cookie authentication, structured JSON logging, and Prometheus metrics.
- Database: PostgreSQL, either local Docker, Kubernetes StatefulSet for non-production, or RDS from Terraform.
- Secrets: `JWT_SECRET_FILE` and `DATABASE_URL_FILE` support Vault Agent file injection. Direct Vault lookup is available for JWT secrets through `VAULT_ADDR`.
- Observability: Prometheus scrapes `/metrics`, Grafana visualizes request rate, latency, CPU, and memory, and Fluent Bit forwards JSON logs to Elasticsearch.
