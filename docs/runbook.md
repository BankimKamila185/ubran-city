# MetroCore Operations Runbook

## Health Checks

```bash
curl https://metrocore.example.com/login
kubectl -n metrocore get pods
kubectl -n metrocore logs deploy/metrocore-backend
```

## Metrics

Backend metrics are exposed at `/metrics` and include:

- `metrocore_http_requests_total`
- `metrocore_http_request_duration_seconds`
- `metrocore_process_*`

## Common Rollback

```bash
kubectl -n metrocore rollout undo deployment/metrocore-backend
kubectl -n metrocore rollout undo deployment/metrocore-frontend
```

## Secret Rotation

1. Update Vault secrets:

```bash
vault kv put secret/metrocore/backend jwt_secret="<new-secret>"
vault kv put secret/metrocore/database database_url="<new-database-url>"
```

2. Restart backend pods:

```bash
kubectl -n metrocore rollout restart deployment/metrocore-backend
```

JWT rotation invalidates existing operator sessions by design.
