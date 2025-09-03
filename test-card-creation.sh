#!/bin/bash

echo "Testing card creation..."

# Get token
echo "1. Getting authentication token..."
TOKEN=$(curl -s -X POST \
  "http://192.168.68.63:8080/realms/cardflow/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin@cardflow.local" \
  -d "password=admin123" \
  -d "grant_type=password" \
  -d "client_id=cardflow-frontend" | jq -r '.access_token')

if [ "$TOKEN" == "null" ] || [ -z "$TOKEN" ]; then
  echo "Failed to get token"
  exit 1
fi

echo "✓ Got token"

# Test card creation
echo "2. Creating business card..."
RESPONSE=$(curl -s -X POST \
  "http://192.168.68.63:3001/api/cards" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Business Card",
    "templateId": "8655a5e8-a711-419a-90b1-21a904c54fb5",
    "data": {
      "name": "John Doe",
      "title": "Software Developer",
      "company": "Tech Corp",
      "email": "john@example.com",
      "phone": "+1234567890"
    },
    "isPublic": true,
    "analyticsEnabled": true
  }')

echo "Response: $RESPONSE"

# Check if successful
if echo "$RESPONSE" | jq -e '.id' > /dev/null 2>&1; then
  echo ""
  echo "✅ Card created successfully!"
  echo "$RESPONSE" | jq .
else
  echo ""
  echo "❌ Card creation failed"
  echo "$RESPONSE" | jq .
fi