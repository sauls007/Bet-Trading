#!/usr/bin/env bash
# Serve the app and the marketing site locally.
#   App  -> http://localhost:8888/
#   Site -> http://localhost:8889/
set -e
cd "$(dirname "$0")"
APP_PORT="${APP_PORT:-8888}"
SITE_PORT="${SITE_PORT:-8889}"
trap 'kill 0' EXIT INT TERM
python3 -m http.server "$APP_PORT"  --directory app  >/dev/null 2>&1 &
python3 -m http.server "$SITE_PORT" --directory site >/dev/null 2>&1 &
echo "  App:  http://localhost:$APP_PORT/   (the product)"
echo "  Site: http://localhost:$SITE_PORT/   (marketing / guides / tools)"
wait
