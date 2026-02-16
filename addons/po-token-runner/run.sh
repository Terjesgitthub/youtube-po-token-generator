#!/bin/sh
set -eu

OPTIONS_FILE="/data/options.json"

# Default values
WEBHOOK_SECRET=""
PORT=3000
HA_WWW_DIR="/config/www/ai-tools"

if [ -f "$OPTIONS_FILE" ]; then
  # Read options.json using jq (installed in Dockerfile)
  if jq -e . >/dev/null 2>&1 < "$OPTIONS_FILE"; then
    WEBHOOK_SECRET=$(jq -r '.webhook_secret // ""' "$OPTIONS_FILE")
    PORT=$(jq -r '.port // 3000' "$OPTIONS_FILE")
    HA_WWW_DIR=$(jq -r '.ha_www_dir // "/config/www/ai-tools"' "$OPTIONS_FILE")
  fi
fi

export WEBHOOK_SECRET
export PORT
export HA_WWW_DIR

echo "[po-token-runner] starting with PORT=$PORT HA_WWW_DIR=$HA_WWW_DIR"

# Ensure HA www dir exists and is writable
mkdir -p "$HA_WWW_DIR" || true
chmod u+rwx "$HA_WWW_DIR" || true

# If the app expects to run from the repository root, ensure current dir
cd /app || true

# Enforce that a webhook secret is set via add-on options. Header-based auth (x-api-key) is the recommended method.
if [ -z "$WEBHOOK_SECRET" ] || [ "$WEBHOOK_SECRET" = "null" ]; then
  echo "[po-token-runner] ERROR: add-on option 'webhook_secret' is not set. Set it in the add-on configuration before starting." >&2
  exit 1
fi

echo "[po-token-runner] using header auth (x-api-key). Query ?secret=... is available for manual testing only."

node ./scripts/webhook-runner.js
