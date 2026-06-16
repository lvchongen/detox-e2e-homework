#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/medusa-backend/apps/backend"
MOBILE_ENV="$ROOT_DIR/medusa-mobile-react-native/.env"
TEST_EMAIL="detox@example.com"
TEST_PASSWORD="password123"
POSTGRES_CONTAINER="medusa-postgres"
POSTGRES_USER="medusa"
POSTGRES_DB="medusa-store"

if ! docker ps --format '{{.Names}}' | grep -qx "$POSTGRES_CONTAINER"; then
  echo "$POSTGRES_CONTAINER is not running."
  echo "Run: $ROOT_DIR/scripts/start-medusa-mobile.sh"
  exit 1
fi

PUBLISHABLE_KEY="$(
  docker exec -i "$POSTGRES_CONTAINER" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc \
    "select token from api_key where type = 'publishable' and revoked_at is null and deleted_at is null order by created_at desc limit 1;"
)"

if [ -z "$PUBLISHABLE_KEY" ]; then
  echo "Could not find a publishable API key in the Medusa database."
  exit 1
fi

echo "Ensuring local Detox product images exist..."
"$ROOT_DIR/scripts/prepare-detox-images.sh"

echo "Ensuring Detox products exist..."
(
  cd "$BACKEND_DIR"
  node ../../node_modules/@medusajs/cli/cli.js exec src/scripts/seed-detox-products.ts
)

echo "Ensuring default Medusa product images are local..."
"$ROOT_DIR/scripts/localize-medusa-default-images.sh" >/dev/null

echo "Pinning primary E2E products to the top of the catalog..."
docker exec -i "$POSTGRES_CONTAINER" psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null <<'SQL'
UPDATE product
SET created_at = now() + interval '3 seconds', updated_at = now() + interval '3 seconds'
WHERE handle = 'detox-hoodie';

UPDATE product
SET created_at = now() + interval '2 seconds', updated_at = now() + interval '2 seconds'
WHERE handle = 'detox-cap';

UPDATE product
SET created_at = now() + interval '1 seconds', updated_at = now() + interval '1 seconds'
WHERE handle = 'detox-tote-bag';
SQL

echo "Resetting test customer account..."
docker exec -i "$POSTGRES_CONTAINER" psql -v ON_ERROR_STOP=1 -v email="$TEST_EMAIL" -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null <<'SQL'
WITH test_auth AS (
  SELECT ai.id
  FROM auth_identity ai
  INNER JOIN provider_identity pi ON pi.auth_identity_id = ai.id
  WHERE lower(pi.entity_id) = lower(:'email')
)
DELETE FROM auth_identity
WHERE id IN (SELECT id FROM test_auth);

WITH test_customers AS (
  SELECT id
  FROM customer
  WHERE lower(email) = lower(:'email')
)
DELETE FROM customer_account_holder
WHERE customer_id IN (SELECT id FROM test_customers);

WITH test_customers AS (
  SELECT id
  FROM customer
  WHERE lower(email) = lower(:'email')
)
DELETE FROM customer_group_customer
WHERE customer_id IN (SELECT id FROM test_customers);

DELETE FROM customer
WHERE lower(email) = lower(:'email');
SQL

if ! curl -fsS http://localhost:9000/health >/dev/null 2>&1; then
  echo "Medusa backend must be running on http://localhost:9000 to create the test customer."
  echo "Run: $ROOT_DIR/scripts/start-medusa-mobile.sh"
  exit 1
fi

echo "Creating test customer account..."
PUBLISHABLE_KEY="$PUBLISHABLE_KEY" node <<'NODE'
const baseUrl = "http://localhost:9000";
const publishableKey = process.env.PUBLISHABLE_KEY;
const email = "detox@example.com";
const password = "password123";

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      "x-publishable-api-key": publishableKey,
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  let body = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { raw: text };
  }
  return { response, body };
}

const registration = await request("/auth/customer/emailpass/register", {
  method: "POST",
  body: JSON.stringify({ email, password }),
});

if (!registration.response.ok) {
  console.error("Could not register test auth identity:", registration.body);
  process.exit(1);
}

const registrationToken = registration.body.token;
if (!registrationToken) {
  console.error("Registration did not return a token:", registration.body);
  process.exit(1);
}

const customer = await request("/store/customers", {
  method: "POST",
  headers: {
    authorization: `Bearer ${registrationToken}`,
  },
  body: JSON.stringify({
    email,
    first_name: "Detox",
    last_name: "User",
  }),
});

if (!customer.response.ok) {
  console.error("Could not create test customer account:", customer.body);
  process.exit(1);
}

const login = await request("/auth/customer/emailpass", {
  method: "POST",
  body: JSON.stringify({ email, password }),
});

if (!login.response.ok || !login.body.token) {
  console.error("Created test customer account, but login failed:", login.body);
  process.exit(1);
}

const verifiedCustomer = await request("/store/customers/me", {
  headers: {
    authorization: `Bearer ${login.body.token}`,
  },
});

if (!verifiedCustomer.response.ok || verifiedCustomer.body.customer?.email !== email) {
  console.error("Created test customer account, but customer session verification failed:", verifiedCustomer.body);
  process.exit(1);
}

console.log(`Created test customer: ${email} / ${password}`);
NODE

cat > "$MOBILE_ENV" <<ENV
MEDUSA_BACKEND_URL=http://localhost:9000
PUBLISHABLE_API_KEY=$PUBLISHABLE_KEY
DEFAULT_LOCALE=en-US
ENV

echo "Done."
echo "Products: $(curl -fsS -H "x-publishable-api-key: $PUBLISHABLE_KEY" 'http://localhost:9000/store/products?limit=100' | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).count))")"
echo "Test account: $TEST_EMAIL / $TEST_PASSWORD"
