#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
MOBILE_DIR="$ROOT_DIR/medusa-mobile-react-native"
BACKEND_DIR="$ROOT_DIR/medusa-backend/apps/backend"
IMAGE_DIR="$ROOT_DIR/detox-product-images"
BACKEND_ENV="$BACKEND_DIR/.env"
MOBILE_ENV="$MOBILE_DIR/.env"
APP_ID="org.reactjs.native.example.RnStarterMedusa"
CONFLICTING_APP_ID="com.storefront.app"
POSTGRES_CONTAINER="medusa-postgres"
POSTGRES_USER="medusa"
POSTGRES_PASSWORD="medusa"
POSTGRES_DB="medusa-store"

"$ROOT_DIR/scripts/stop-medusa-mobile.sh" >/dev/null

port_is_listening() {
  local port="$1"
  lsof -tiTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1
}

ensure_screen() {
  local name="$1"
  local port="$2"
  local command="$3"

  if port_is_listening "$port"; then
    return
  fi

  if screen -ls | grep -q "[.]$name[[:space:]]"; then
    return
  fi

  screen -dmS "$name" zsh -lc "$command"
}

ensure_node_dependencies() {
  if [ ! -d "$ROOT_DIR/medusa-backend/node_modules" ]; then
    echo "Installing backend dependencies..."
    (cd "$ROOT_DIR/medusa-backend" && npm install)
  fi

  if [ ! -d "$MOBILE_DIR/node_modules" ]; then
    echo "Installing mobile dependencies..."
    (cd "$MOBILE_DIR" && npm install)
  fi
}

ensure_postgres() {
  if docker ps --format '{{.Names}}' | grep -qx "$POSTGRES_CONTAINER"; then
    return
  fi

  if docker ps -a --format '{{.Names}}' | grep -qx "$POSTGRES_CONTAINER"; then
    echo "Starting $POSTGRES_CONTAINER..."
    docker start "$POSTGRES_CONTAINER" >/dev/null
  else
    echo "Creating $POSTGRES_CONTAINER..."
    docker run -d \
      --name "$POSTGRES_CONTAINER" \
      -e POSTGRES_USER="$POSTGRES_USER" \
      -e POSTGRES_PASSWORD="$POSTGRES_PASSWORD" \
      -e POSTGRES_DB="$POSTGRES_DB" \
      -p 5432:5432 \
      postgres:15 >/dev/null
  fi

  echo "Waiting for Postgres..."
  for _ in {1..60}; do
    if docker exec "$POSTGRES_CONTAINER" pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1; then
      return
    fi
    sleep 1
  done

  docker exec "$POSTGRES_CONTAINER" pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null
}

ensure_env_files() {
  cat > "$BACKEND_ENV" <<ENV
MEDUSA_ADMIN_ONBOARDING_TYPE=default
STORE_CORS=http://localhost:8000,https://docs.medusajs.com
ADMIN_CORS=http://localhost:5173,http://localhost:9000,https://docs.medusajs.com
AUTH_CORS=http://localhost:5173,http://localhost:9000,http://localhost:8000,https://docs.medusajs.com
REDIS_URL=
JWT_SECRET=supersecret
COOKIE_SECRET=supersecret
AUTH_MFA_ENCRYPTION_KEY=445b4d7763181194a2700c1a7ec5645697def0c056b3652202a1785e34c3041a
DATABASE_URL=postgres://$POSTGRES_USER:$POSTGRES_PASSWORD@localhost:5432/$POSTGRES_DB
DB_NAME=medusa-backend
ENV
}

ensure_backend_database() {
  echo "Ensuring Medusa database is ready..."
  (
    cd "$BACKEND_DIR"
    node ../../node_modules/@medusajs/cli/cli.js db:setup
  )
}

ensure_base_seed() {
  local count
  count="$(
    docker exec -i "$POSTGRES_CONTAINER" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc \
      "select count(*) from sales_channel where name = 'Default Sales Channel';" 2>/dev/null || echo "0"
  )"

  if [ "$count" = "0" ]; then
    echo "Seeding base Medusa data..."
    (
      cd "$BACKEND_DIR"
      node ../../node_modules/@medusajs/cli/cli.js exec src/migration-scripts/initial-data-seed.ts
    )
  fi
}

current_publishable_key() {
  docker exec -i "$POSTGRES_CONTAINER" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc \
    "select token from api_key where type = 'publishable' and revoked_at is null and deleted_at is null order by created_at desc limit 1;"
}

ensure_mobile_env() {
  local publishable_key
  publishable_key="$(current_publishable_key)"

  if [ -z "$publishable_key" ]; then
    echo "Could not find a publishable API key in the Medusa database."
    exit 1
  fi

  cat > "$MOBILE_ENV" <<ENV
MEDUSA_BACKEND_URL=http://localhost:9000
PUBLISHABLE_API_KEY=$publishable_key
DEFAULT_LOCALE=en-US
ENV
}

ensure_node_dependencies
ensure_postgres
ensure_env_files
ensure_backend_database
ensure_base_seed
ensure_mobile_env

echo "Starting backend and Metro in detached screen sessions..."
"$ROOT_DIR/scripts/prepare-detox-images.sh"
ensure_screen "medusa-images" "9100" "cd '$IMAGE_DIR' && python3 -m http.server 9100 --bind 127.0.0.1 >> '$ROOT_DIR/medusa-images.log' 2>&1"
ensure_screen "medusa-backend" "9000" "cd '$BACKEND_DIR' && node ../../node_modules/@medusajs/cli/cli.js develop >> '$ROOT_DIR/medusa-backend/backend-screen.log' 2>&1"
ensure_screen "medusa-metro" "8081" "cd '$MOBILE_DIR' && npm start -- --reset-cache >> '$MOBILE_DIR/metro-screen.log' 2>&1"

echo "Waiting for local image server..."
for _ in {1..30}; do
  if curl -fsS http://localhost:9100/detox-catalog-001.jpg >/dev/null 2>&1; then
    break
  fi
  sleep 1
done
curl -fsS http://localhost:9100/detox-catalog-001.jpg >/dev/null

echo "Waiting for Medusa backend..."
for _ in {1..60}; do
  if curl -fsS http://localhost:9000/health >/dev/null 2>&1; then
    break
  fi
  sleep 1
done
curl -fsS http://localhost:9000/health >/dev/null

echo "Waiting for Metro..."
for _ in {1..60}; do
  if curl -fsS http://localhost:8081/status >/dev/null 2>&1; then
    break
  fi
  sleep 1
done
curl -fsS http://localhost:8081/status >/dev/null

echo "Ensuring seeded Detox data exists..."
"$ROOT_DIR/scripts/seed-detox-data.sh"

open -a Simulator

if ! xcrun simctl list devices booted | grep -q '(Booted)'; then
  echo "Booting iPhone 16 simulator..."
  xcrun simctl boot "iPhone 16" || true
fi

echo "Launching mobile app..."
xcrun simctl terminate booted "$CONFLICTING_APP_ID" >/dev/null 2>&1 || true
xcrun simctl terminate booted "$APP_ID" >/dev/null 2>&1 || true
echo "Detox will install and launch the mobile app during test runs."

echo "Ready."
echo "Backend: http://localhost:9000"
echo "Metro: http://localhost:8081"
echo "Images: http://localhost:9100"
echo "Screen sessions:"
screen -ls | grep 'medusa-' || true
