# MetroCore Disaster Recovery Plan

## Objectives

- RPO: 24 hours for PostgreSQL in the baseline Terraform stack.
- RTO: 2 hours for application redeploy after cluster or node failure.
- Priority: restore database first, then backend, then frontend, then observability.

## Backup Strategy

- PostgreSQL RDS: automated backups retained for 7 days.
- Kubernetes manifests: version-controlled in `k8s/`.
- Terraform state: store remotely in encrypted S3 with DynamoDB locking.
- Vault: enable storage backend snapshots and test restore procedures quarterly.
- Grafana dashboards and Prometheus config: version-controlled in `monitoring/`.

## Restore Procedure

1. Provision or recover infrastructure with Terraform.
2. Restore PostgreSQL from the latest valid snapshot or point-in-time recovery target.
3. Restore Vault data or re-create required secrets:
   - `secret/metrocore/backend.jwt_secret`
   - `secret/metrocore/database.database_url`
4. Reconnect `kubectl` to the recovered EKS cluster.
5. Deploy application manifests:

```bash
kubectl apply -k k8s/overlays/production
```

6. Verify backend health and metrics:

```bash
kubectl -n metrocore port-forward svc/metrocore-backend 5000:5000
curl http://localhost:5000/healthz
curl http://localhost:5000/metrics
```

7. Verify frontend login flow through ingress.
8. Confirm logs are reaching Elasticsearch/Kibana and metrics are visible in Grafana.

## Incident Checklist

- Capture outage start time and suspected blast radius.
- Freeze non-essential deployments.
- Restore database from snapshot if corruption or data loss is confirmed.
- Rotate JWT and database credentials if secret exposure is suspected.
- Record recovery actions and timeline in a post-incident report.
