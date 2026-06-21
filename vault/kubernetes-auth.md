# Vault Kubernetes Auth Setup

This project supports Vault in two ways:

- `VAULT_ADDR` + `VAULT_TOKEN` + `VAULT_JWT_SECRET_PATH` for direct backend startup lookup.
- Vault Agent Injector in Kubernetes, writing secrets to files consumed by `JWT_SECRET_FILE` and `DATABASE_URL_FILE`.

## Store Secrets

```bash
vault kv put secret/metrocore/backend jwt_secret="$(openssl rand -hex 32)"
vault kv put secret/metrocore/database database_url="postgresql://USER:PASSWORD@HOST:5432/metrocore?schema=public"
```

## Apply Policy

```bash
vault policy write metrocore vault/policy.hcl
```

## Enable Kubernetes Auth

```bash
vault auth enable kubernetes
vault write auth/kubernetes/config \
  kubernetes_host="https://$KUBERNETES_PORT_443_TCP_ADDR:443"
```

## Bind Role

```bash
vault write auth/kubernetes/role/metrocore-backend \
  bound_service_account_names=metrocore-backend \
  bound_service_account_namespaces=metrocore \
  policies=metrocore \
  ttl=24h
```

The Kubernetes deployment in `k8s/base/backend.yaml` uses the `metrocore-backend` role and mounts:

- `/vault/secrets/jwt_secret`
- `/vault/secrets/database_url`
