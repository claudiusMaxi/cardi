#!/bin/bash

# Reset backend client script
KEYCLOAK_URL="http://192.168.68.63:8080"
ADMIN_USER="keycloak-admin"
ADMIN_PASSWORD="KeycloakAdmin123!"

echo "Resetting backend client..."

# Get admin access token
echo "1. Getting admin access token..."
ADMIN_TOKEN=$(curl -s -X POST \
  "${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=${ADMIN_USER}" \
  -d "password=${ADMIN_PASSWORD}" \
  -d "grant_type=password" \
  -d "client_id=admin-cli" | jq -r '.access_token')

if [ "$ADMIN_TOKEN" == "null" ] || [ -z "$ADMIN_TOKEN" ]; then
  echo "Failed to get admin token"
  exit 1
fi

echo "✓ Got admin token"

# Get backend client UUID
echo "2. Finding backend client..."
BACKEND_CLIENT_UUID=$(curl -s -X GET \
  "${KEYCLOAK_URL}/admin/realms/cardflow/clients?clientId=cardflow-backend" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" | jq -r '.[0].id')

if [ "$BACKEND_CLIENT_UUID" != "null" ] && [ -n "$BACKEND_CLIENT_UUID" ]; then
  echo "3. Deleting existing backend client..."
  curl -s -X DELETE \
    "${KEYCLOAK_URL}/admin/realms/cardflow/clients/${BACKEND_CLIENT_UUID}" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}"
  echo "✓ Deleted existing client"
fi

# Create new backend client with explicit secret
echo "4. Creating new backend client..."
curl -s -X POST \
  "${KEYCLOAK_URL}/admin/realms/cardflow/clients" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "clientId": "cardflow-backend",
    "enabled": true,
    "publicClient": false,
    "bearerOnly": false,
    "protocol": "openid-connect",
    "secret": "backend-secret-key",
    "serviceAccountsEnabled": true,
    "standardFlowEnabled": false,
    "directAccessGrantsEnabled": false,
    "attributes": {
      "use.refresh.tokens": "false",
      "client_credentials.use_refresh_token": "false"
    }
  }' && echo "✓ Backend client created with secret: backend-secret-key"

echo ""
echo "🎉 Backend client reset completed!"
echo "The client secret is: backend-secret-key"
echo ""