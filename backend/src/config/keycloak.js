const session = require('express-session');
const Keycloak = require('keycloak-connect');

// Configure session store
const memoryStore = new session.MemoryStore();

// Keycloak configuration
const keycloakConfig = {
  realm: process.env.KEYCLOAK_REALM || 'cardflow',
  'auth-server-url': process.env.KEYCLOAK_URL || 'http://localhost:8080',
  'ssl-required': 'external',
  resource: process.env.KEYCLOAK_CLIENT_ID || 'cardflow-backend',
  'bearer-only': true,
  'confidential-port': 0,
  credentials: {
    secret: process.env.KEYCLOAK_CLIENT_SECRET || 'backend-secret-key'
  },
  'policy-enforcer': {}
};

// Create Keycloak instance
const keycloak = new Keycloak({ store: memoryStore }, keycloakConfig);

// Session configuration for Keycloak
const sessionConfig = {
  secret: process.env.SESSION_SECRET || 'some-secret-for-sessions',
  resave: false,
  saveUninitialized: true,
  store: memoryStore,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 30 // 30 minutes
  }
};

module.exports = {
  keycloak,
  sessionConfig,
  keycloakConfig
};