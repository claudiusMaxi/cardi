#!/bin/bash

# Fix client configuration script
KEYCLOAK_URL="http://192.168.68.63:8080"
ADMIN_USER="keycloak-admin"
ADMIN_PASSWORD="KeycloakAdmin123!"

echo "Fixing client configuration..."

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
  echo "Failed to get admin token. Check Keycloak is running and credentials are correct."
  exit 1
fi

echo "✓ Got admin token"

# Get frontend client UUID
echo "2. Getting frontend client details..."
FRONTEND_CLIENT_UUID=$(curl -s -X GET \
  "${KEYCLOAK_URL}/admin/realms/cardflow/clients?clientId=cardflow-frontend" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" | jq -r '.[0].id')

if [ "$FRONTEND_CLIENT_UUID" == "null" ] || [ -z "$FRONTEND_CLIENT_UUID" ]; then
  echo "Frontend client not found"
  exit 1
fi

echo "✓ Frontend client found: $FRONTEND_CLIENT_UUID"

# Update frontend client to enable direct access grants
echo "3. Updating frontend client configuration..."
curl -s -X PUT \
  "${KEYCLOAK_URL}/admin/realms/cardflow/clients/${FRONTEND_CLIENT_UUID}" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "clientId": "cardflow-frontend",
    "enabled": true,
    "publicClient": true,
    "directAccessGrantsEnabled": true,
    "redirectUris": ["*"],
    "webOrigins": ["*"],
    "protocol": "openid-connect",
    "attributes": {
      "pkce.code.challenge.method": "S256"
    }
  }' && echo "✓ Frontend client updated"

echo ""
echo "🎉 Client configuration fixed!"
echo ""