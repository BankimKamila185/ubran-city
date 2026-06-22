# Project MetroCore – National Urban Infrastructure Command Platform

MetroCore is an enterprise-scale DevOps ecosystem and centralized command platform designed to coordinate transportation networks, smart utilities, public safety systems, and municipal operations.

This repository integrates infrastructure automation, modern container orchestration, CI/CD pipelines, robust observability setups, and disaster recovery simulation controls.

---

## 🛠️ Architecture Map

The project maps directly to the following components:

```
├── backend/                       # Express API (Node.js/Prisma/TypeScript)
├── frontend/                      # Next.js Operations Dashboard (React/TypeScript)
├── infra/terraform/               # AWS Infrastructure Automation (VPC, EKS, ECR, RDS)
├── k8s/                           # Kubernetes Orchestration Manifests (Deployments, HPA, Ingress)
│   ├── base/                      # Application deployments, HPAs, and Service Accounts
│   ├── overlays/production/       # Production cluster settings & secrets
│   └── jobs/                      # Run-once Database migration jobs
├── logging/                       # Logging Infrastructure (Fluent Bit & ELK Stack configurations)
├── monitoring/                    # Observability Setup (Prometheus & Grafana dashboard)
├── vault/                         # Secret Management (Vault Policies & Kubernetes Auth settings)
└── docs/                          # Runbooks, Architecture logs, and DR simulation scripts
```

---

## 🚀 Quickstart Guides

### 1. Local Development (Docker Compose)

Initialize the environment and run the full stack locally:

```bash
# 1. Setup local environment variables
cp .env.example .env

# 2. Create the local JWT secret
mkdir -p secrets
openssl rand -hex 32 > secrets/jwt_secret.txt

# 3. Spin up PostgreSQL, Backend, and Frontend containers
docker compose up --build -d
```

* **Frontend Console:** [http://localhost:3002](http://localhost:3002)
* **Backend API:** [http://localhost:5001](http://localhost:5001)
* **Default Credentials:**
  * **Username:** `admin`
  * **Password:** `MetroCoreAdmin2026!`

---

### 2. Observability Setup (Prometheus & Grafana)

To collect performance telemetry and visualize system health:

```bash
# Start Prometheus and Grafana containers
cd monitoring
docker compose -f docker-compose.observability.yml up -d
```

* **Prometheus Dashboard:** [http://localhost:9090](http://localhost:9090)
* **Grafana Visualization Console:** [http://localhost:3003](http://localhost:3003)
  * **Credentials:** `admin` / `admin`
  * **MetroCore Dashboard:** Pre-loaded at `/dashboards/metrocore-api`

---

## ☁️ Production AWS & Kubernetes Deployments

### Terraform Provisioning
Provision the secure AWS network, databases, container registries, and EKS cluster:
```bash
cd infra/terraform
terraform init
terraform plan -var='db_password=<secure-database-password>'
terraform apply -var='db_password=<secure-database-password>'
```

Configure `kubectl` to point to the newly created EKS cluster:
```bash
aws eks update-kubeconfig --region ap-south-1 --name metrocore-production-eks
```

### CI/CD Pipeline (Jenkins)
The declarative [Jenkinsfile](file:///Users/bankimkamila/untitled%20folder/Jenkinsfile) automates the entire software delivery pipeline:
1. **Quality Gates:** Performs compilation and validation on code and databases (`prisma validate`).
2. **Containerization:** Builds optimized Docker images for frontend and backend.
3. **AWS ECR Push:** Authenticates via CLI tokens and pushes tagged images to ECR.
4. **Prisma DB Migration Job:** Runs database migrations as a run-once Kubernetes Job ([migrate-job.yaml](file:///Users/bankimkamila/untitled%20folder/k8s/jobs/migrate-job.yaml)) to prevent race conditions during scaling.
5. **EKS Deployment Rollout:** Deploys overlays, updates container images, and monitors rollout health.

---

## 🛡️ Disaster Recovery (DR) & Incident Simulation

The system provides robust disaster recovery and simulation runbooks. For complete policies on Recovery Point Objective (RPO) and Recovery Time Objective (RTO), review [docs/disaster-recovery.md](file:///Users/bankimkamila/untitled%20folder/docs/disaster-recovery.md).

An automated CLI manager is provided at [docs/dr-simulation.sh](file:///Users/bankimkamila/untitled%20folder/docs/dr-simulation.sh) to run resilience drills:

```bash
# 1. Simulate a regional cloud outage (scales application replicas to 0)
./docs/dr-simulation.sh simulate-outage

# 2. Simulate security/credential compromise (rotates JWT secrets and re-rolls services)
./docs/dr-simulation.sh simulate-cyber

# 3. Recover services to full high-availability capacity
./docs/dr-simulation.sh recover-services

# 4. Verify system health checks and metrics
./docs/dr-simulation.sh verify-health
```

---

## 💡 Troubleshooting & Performance Optimizations

> [!TIP]
> **Disk and RAM Optimization (e.g. t3.micro Instances):**
> Compiling Next.js within container layers during builds can easily consume 2.5GB+ disk and cause Out-of-Memory failures on small instances. 
> To circumvent this, the frontend Dockerfile is optimized to use pre-built local assets. Build Next.js locally first, and sync the generated `.next` and `public` folders to the deployment environment before running docker containers.
