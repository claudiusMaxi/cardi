#!/bin/bash

# Keycloak setup script
KEYCLOAK_URL="http://192.168.68.63:8080"
ADMIN_USER="keycloak-admin"
ADMIN_PASSWORD="KeycloakAdmin123!"

echo "Setting up Keycloak realm and client..."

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

# Create cardflow realm
echo "2. Creating cardflow realm..."
curl -s -X POST \
  "${KEYCLOAK_URL}/admin/realms" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "realm": "cardflow",
    "enabled": true,
    "displayName": "CardFlow",
    "loginWithEmailAllowed": true,
    "registrationAllowed": true,
    "resetPasswordAllowed": true
  }' && echo "✓ Realm created"

# Create frontend client
echo "3. Creating frontend client..."
curl -s -X POST \
  "${KEYCLOAK_URL}/admin/realms/cardflow/clients" \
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
  }' && echo "✓ Frontend client created"

# Create backend client
echo "4. Creating backend client..."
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
      "oauth2.device.authorization.grant.enabled": "false",
      "oidc.ciba.grant.enabled": "false",
      "client.secret.creation.time": "1234567890"
    }
  }' && echo "✓ Backend client created"

# Configure backend client roles for token introspection
echo "5. Configuring backend client roles..."

# Get the backend client UUID
BACKEND_CLIENT_UUID=$(curl -s -X GET \
  "${KEYCLOAK_URL}/admin/realms/cardflow/clients?clientId=cardflow-backend" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" | jq -r '.[0].id')

if [ "$BACKEND_CLIENT_UUID" != "null" ] && [ -n "$BACKEND_CLIENT_UUID" ]; then
  # Add realm-management client roles to the backend service account
  REALM_MGMT_CLIENT_UUID=$(curl -s -X GET \
    "${KEYCLOAK_URL}/admin/realms/cardflow/clients?clientId=realm-management" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}" | jq -r '.[0].id')
  
  # Get view-clients role
  VIEW_CLIENTS_ROLE=$(curl -s -X GET \
    "${KEYCLOAK_URL}/admin/realms/cardflow/clients/${REALM_MGMT_CLIENT_UUID}/roles/view-clients" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}")
  
  # Assign view-clients role to backend service account
  curl -s -X POST \
    "${KEYCLOAK_URL}/admin/realms/cardflow/users/service-account-cardflow-backend/role-mappings/clients/${REALM_MGMT_CLIENT_UUID}" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}" \
    -H "Content-Type: application/json" \
    -d "[${VIEW_CLIENTS_ROLE}]"
  
  echo "✓ Backend client roles configured"
else
  echo "⚠ Could not configure backend client roles - client UUID not found"
fi

# Create test user
echo "6. Creating test user..."
curl -s -X POST \
  "${KEYCLOAK_URL}/admin/realms/cardflow/users" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin@cardflow.local",
    "email": "admin@cardflow.local",
    "firstName": "Admin",
    "lastName": "User",
    "enabled": true,
    "credentials": [{
      "type": "password",
      "value": "admin123",
      "temporary": false
    }]
  }' && echo "✓ Test user created"

echo ""
echo "🎉 Keycloak setup completed!"
echo ""
echo "You can now:"
echo "- Access the app at: http://192.168.68.63:3000"
echo "- Login with: admin@cardflow.local / admin123"
echo "- Access Keycloak admin at: ${KEYCLOAK_URL}"
echo ""