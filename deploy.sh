#!/usr/bin/env bash
set -euo pipefail

# Production deployment script for Google Cloud Run (handles 3,000+ concurrent users)
PROJECT_ID="${GOOGLE_CLOUD_PROJECT:-favorable-federation-mv0ns}"
REGION="${CLOUD_RUN_REGION:-europe-west1}"
SERVICE_NAME="${CLOUD_RUN_SERVICE:-university-study-hub}"

echo "Deploying ${SERVICE_NAME} to project ${PROJECT_ID} in ${REGION}..."

gcloud run deploy "${SERVICE_NAME}" \
  --project="${PROJECT_ID}" \
  --source="." \
  --region="${REGION}" \
  --platform="managed" \
  --allow-unauthenticated \
  --port=8080 \
  --cpu=2 \
  --memory=1Gi \
  --min-instances=1 \
  --max-instances=50 \
  --concurrency=100 \
  --timeout=60 \
  --cpu-boost \
  --set-env-vars="NODE_ENV=production" \
  --set-secrets="GEMINI_API_KEY=GEMINI_API_KEY:latest"

echo "Deployment complete!"
