# MetroCore Centralized Logging

The backend writes JSON logs through Pino. In Kubernetes, use `logging/fluent-bit-config.yaml` with a standard Elasticsearch/Kibana deployment to ship MetroCore container logs into `metrocore-*` indexes.

Recommended stack:

```bash
kubectl create namespace logging
helm repo add elastic https://helm.elastic.co
helm install elasticsearch elastic/elasticsearch -n logging
helm install kibana elastic/kibana -n logging
kubectl apply -f logging/fluent-bit-config.yaml
```

For managed platforms, point the Fluent Bit `OUTPUT` section at the managed Elasticsearch/OpenSearch endpoint and keep the application logging unchanged.
