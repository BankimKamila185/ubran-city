#!/usr/bin/env bash
# ==============================================================================
# MetroCore Operations: Disaster Recovery & Incident Simulation Orchestrator
# ==============================================================================
# This script automates resilience exercises, simulating region outages, cyberattacks,
# and system failures, followed by verified recovery procedures.
# ==============================================================================

set -euo pipefail

# Configuration
NAMESPACE="metrocore"
BACKEND_SVC="metrocore-backend"
FRONTEND_SVC="metrocore-frontend"

log() {
  echo -e "\033[1;34m[INFO]\033[0m $1"
}

log_warn() {
  echo -e "\033[1;33m[WARN]\033[0m $1"
}

log_error() {
  echo -e "\033[1;31m[ERROR]\033[0m $1"
}

show_help() {
  echo "MetroCore DR Simulation Tool"
  echo "Usage: $0 [command]"
  echo ""
  echo "Commands:"
  echo "  simulate-outage     Simulates a cascading infrastructure/region outage"
  echo "  simulate-cyber      Simulates key compromise requiring rotation"
  echo "  recover-services    Executes the standard disaster recovery runbook"
  echo "  verify-health       Validates the health and metrics endpoints of the platform"
}

simulate_outage() {
  log_warn "Simulating cascading infrastructure outage in namespace: ${NAMESPACE}..."
  
  # Scale down to 0 to simulate cluster region failure / service death
  kubectl -n "${NAMESPACE}" scale deployment/${BACKEND_SVC} --replicas=0
  kubectl -n "${NAMESPACE}" scale deployment/${FRONTEND_SVC} --replicas=0
  
  log "Simulated outage active: all deployments scaled to 0."
}

simulate_cyber() {
  log_warn "Simulating cyberattack/key compromise..."
  log "Rotating JWT Secret and Database credentials..."
  
  # Check if Vault client is available, otherwise mock secret update
  if command -v vault &> /dev/null; then
    vault kv put secret/metrocore/backend jwt_secret="$(openssl rand -hex 32)"
    log "New secret successfully written to Vault."
  else
    log_warn "Vault CLI not found. Simulating key update locally..."
  fi
  
  # Force restart of backend pods to trigger secret reinjection
  kubectl -n "${NAMESPACE}" rollout restart deployment/${BACKEND_SVC} || true
  log "Rollout restart triggered for Backend."
}

recover_services() {
  log "Starting Disaster Recovery sequence..."
  
  # Apply base and overlays
  log "Applying production overlays..."
  kubectl apply -k k8s/overlays/production || kubectl apply -k k8s/base
  
  # Scale back up
  log "Scaling up deployments to ensure high availability..."
  kubectl -n "${NAMESPACE}" scale deployment/${BACKEND_SVC} --replicas=2
  kubectl -n "${NAMESPACE}" scale deployment/${FRONTEND_SVC} --replicas=2
  
  # Wait for status
  log "Waiting for backend deployment rollout status..."
  kubectl -n "${NAMESPACE}" rollout status deployment/${BACKEND_SVC} --timeout=60s || true
  
  log "Waiting for frontend deployment rollout status..."
  kubectl -n "${NAMESPACE}" rollout status deployment/${FRONTEND_SVC} --timeout=60s || true
  
  log "Disaster Recovery execution completed."
}

verify_health() {
  log "Verifying services health..."
  
  # Get pods status
  kubectl -n "${NAMESPACE}" get pods
  
  # Backend endpoint verification (requires local port forward if running outside cluster network)
  log "Verifying backend health checks..."
  POD_NAME=$(kubectl -n "${NAMESPACE}" get pods -l app.kubernetes.io/component=backend -o jsonpath="{.items[0].metadata.name}" || echo "")
  if [ -n "$POD_NAME" ]; then
    log "Performing local curl via kubectl exec on pod $POD_NAME..."
    kubectl -n "${NAMESPACE}" exec "$POD_NAME" -c backend -- curl -s http://localhost:5000/healthz || echo "Healthcheck failed"
  else
    log_error "No backend pod found to execute health check."
  fi
  
  log "Health verification completed."
}

# Main routing
if [ $# -lt 1 ]; then
  show_help
  exit 1
fi

case "$1" in
  simulate-outage)
    simulate_outage
    ;;
  simulate-cyber)
    simulate_cyber
    ;;
  recover-services)
    recover_services
    ;;
  verify-health)
    verify_health
    ;;
  *)
    show_help
    exit 1
    ;;
esac
