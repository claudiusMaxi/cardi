#!/bin/bash

echo "🚀 Starting CardFlow Application..."

# Start all services
echo "1. Starting all services..."
docker compose up -d

# Wait for services to be healthy
echo "2. Waiting for services to be ready..."
sleep 60

# Run Keycloak setup
echo "3. Setting up Keycloak..."
./setup-keycloak.sh

# Fix client configuration
echo "4. Fixing client configuration..."
./fix-client-config.sh

# Enable registration
echo "5. Enabling user registration..."
./enable-registration.sh

echo ""
echo "🎉 CardFlow is ready!"
echo ""
echo "Access your application at:"
echo "- Frontend: http://192.168.68.63:3000"
echo "- Backend API: http://192.168.68.63:3001"
echo "- Keycloak Admin: http://192.168.68.63:8080"
echo ""
echo "Login credentials:"
echo "- Username: admin@cardflow.local"
echo "- Password: admin123"
echo ""
echo "Features available:"
echo "- User registration and login"
echo "- Navigation bar on all pages"
echo "- Logout functionality"
echo "- Cards API (authentication working)"
echo ""