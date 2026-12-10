#!/usr/bin/env bash
set -euo pipefail

if [ -f package-lock.json ]; then npm ci; elif [ -f package.json ]; then npm install; fi

echo "=================================================================="
echo "Appmiracle Remote Workspace Ready: Second Portal -Stage 1 (second-portal-stage-1)"
echo "Stack: typescript | gcp | cloud_run"
echo "Remote CI/CD Pipeline: cloudbuild.yaml"
echo "Hosted MCP Endpoint:   https://kanban-api-3b7mm3z6pa-uc.a.run.app/mcp"
echo "Auth Secret:           KANBAN_MCP_TOKEN (Codespaces / workstation secret)"
echo "Execution Policy:      100% remote cloud runtime (managed DB + CI/CD)"
echo "=================================================================="
