const express = require('express');
const router = express.Router();

// Get Keycloak configuration for frontend
router.get('/config', (req, res) => {
  const config = {
    url: process.env.KEYCLOAK_URL || 'http://localhost:8080',
    realm: process.env.KEYCLOAK_REALM || 'cardflow',
    clientId: 'cardflow-frontend'
  };
  
  res.json(config);
});

// Health check specific to Keycloak connectivity
router.get('/health', async (req, res) => {
  try {
    const axios = require('axios');
    const keycloakUrl = process.env.KEYCLOAK_URL || 'http://keycloak:8080';
    const realm = process.env.KEYCLOAK_REALM || 'cardflow';
    
    // Check if Keycloak is accessible
    const response = await axios.get(`${keycloakUrl}/realms/${realm}`, {
      timeout: 5000
    });
    
    if (response.status === 200) {
      res.json({ 
        status: 'healthy',
        keycloak: 'connected',
        realm: realm,
        timestamp: new Date().toISOString()
      });
    } else {
      throw new Error('Keycloak not accessible');
    }
  } catch (error) {
    res.status(503).json({ 
      status: 'unhealthy',
      keycloak: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;