#!/bin/bash

# Enable user registration script
KEYCLOAK_URL="http://192.168.68.63:8080"
ADMIN_USER="keycloak-admin"
ADMIN_PASSWORD="KeycloakAdmin123!"

echo "Enabling user registration..."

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

# Update realm to enable registration
echo "2. Enabling user registration in realm..."
curl -s -X PUT \
  "${KEYCLOAK_URL}/admin/realms/cardflow" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "realm": "cardflow",
    "enabled": true,
    "displayName": "CardFlow",
    "loginWithEmailAllowed": true,
    "registrationAllowed": true,
    "resetPasswordAllowed": true
  }' && echo "✓ User registration enabled"

# Get backend client UUID and configure it properly
echo "3. Configuring backend client for token introspection..."
BACKEND_CLIENT_UUID=$(curl -s -X GET \
  "${KEYCLOAK_URL}/admin/realms/cardflow/clients?clientId=cardflow-backend" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" | jq -r '.[0].id')

if [ "$BACKEND_CLIENT_UUID" == "null" ] || [ -z "$BACKEND_CLIENT_UUID" ]; then
  echo "Backend client not found"
  exit 1
fi

# Update backend client configuration
curl -s -X PUT \
  "${KEYCLOAK_URL}/admin/realms/cardflow/clients/${BACKEND_CLIENT_UUID}" \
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
      "oauth2.device.authorization.grant.enabled": "false",
      "oidc.ciba.grant.enabled": "false",
      "client.secret.creation.time": "1234567890"
    }
  }' && echo "✓ Backend client configured"

echo ""
echo "🎉 Configuration completed!"
echo ""
echo "You can now:"
echo "- Register new users at: http://192.168.68.63:3000"
echo "- Login with: admin@cardflow.local / admin123"
echo ""