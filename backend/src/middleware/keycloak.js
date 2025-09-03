const axios = require('axios');
const jwt = require('jsonwebtoken');

/**
 * Keycloak authentication middleware
 * Validates JWT tokens issued by Keycloak
 */
const authenticateKeycloak = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        error: 'Access token required',
        message: 'Authorization header with Bearer token is required' 
      });
    }

    // Verify token with Keycloak
    const isValid = await verifyKeycloakToken(token);
    if (!isValid.valid) {
      return res.status(401).json({ 
        error: 'Invalid token',
        message: isValid.error 
      });
    }

    // Extract user information from token
    const decoded = jwt.decode(token);
    
    req.user = {
      id: decoded.sub,
      username: decoded.preferred_username,
      email: decoded.email,
      firstName: decoded.given_name,
      lastName: decoded.family_name,
      roles: decoded.realm_access?.roles || [],
      role: extractPrimaryRole(decoded.realm_access?.roles || [])
    };

    next();
  } catch (error) {
    console.error('Keycloak authentication error:', error);
    return res.status(403).json({ 
      error: 'Token validation failed',
      message: 'Unable to validate authentication token' 
    });
  }
};

/**
 * Verify token with Keycloak introspection endpoint
 */
const verifyKeycloakToken = async (token) => {
  try {
    const keycloakUrl = process.env.KEYCLOAK_URL || 'http://keycloak:8080';
    const realm = process.env.KEYCLOAK_REALM || 'cardflow';
    const clientId = process.env.KEYCLOAK_CLIENT_ID || 'cardflow-backend';
    const clientSecret = process.env.KEYCLOAK_CLIENT_SECRET || 'backend-secret-key';

    const introspectUrl = `${keycloakUrl}/realms/${realm}/protocol/openid-connect/token/introspect`;
    
    const response = await axios.post(introspectUrl, 
      new URLSearchParams({
        token: token,
        client_id: clientId,
        client_secret: clientSecret
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 5000
      }
    );

    if (response.data.active) {
      return { valid: true };
    } else {
      return { valid: false, error: 'Token is not active' };
    }
  } catch (error) {
    console.error('Token introspection error:', error.message);
    return { valid: false, error: 'Token introspection failed' };
  }
};

/**
 * Extract primary role from roles array
 * Priority: super_admin > org_admin > user > viewer
 */
const extractPrimaryRole = (roles) => {
  const rolePriority = ['super_admin', 'org_admin', 'user', 'viewer'];
  
  for (const role of rolePriority) {
    if (roles.includes(role)) {
      return role;
    }
  }
  
  return 'user'; // default role
};

/**
 * Role-based authorization middleware
 */
const authorizeKeycloakRoles = (...requiredRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'User must be authenticated to access this resource' 
      });
    }

    const userRoles = req.user.roles || [];
    const hasRequiredRole = requiredRoles.some(role => userRoles.includes(role));

    if (!hasRequiredRole) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        message: `Required roles: ${requiredRoles.join(', ')}. User roles: ${userRoles.join(', ')}` 
      });
    }

    next();
  };
};

/**
 * Resource ownership authorization
 * Super admins and org admins can access any resource
 */
const authorizeKeycloakResourceOwnership = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRoles = req.user.roles || [];

    // Super admins and org admins can access any resource
    if (userRoles.includes('super_admin') || userRoles.includes('org_admin')) {
      return next();
    }

    // For regular users, check if they own the resource
    const db = require('../database/db');
    const resourceQuery = 'SELECT user_id FROM business_cards WHERE id = $1';
    const result = await db.query(resourceQuery, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        error: 'Resource not found',
        message: 'The requested business card does not exist' 
      });
    }

    if (result.rows[0].user_id !== userId) {
      return res.status(403).json({ 
        error: 'Access denied',
        message: 'You can only access your own business cards' 
      });
    }

    next();
  } catch (error) {
    console.error('Authorization error:', error);
    res.status(500).json({ 
      error: 'Authorization check failed',
      message: 'Unable to verify resource ownership' 
    });
  }
};

/**
 * Get user information from Keycloak token
 */
const getUserFromToken = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded) return null;

    return {
      id: decoded.sub,
      username: decoded.preferred_username,
      email: decoded.email,
      firstName: decoded.given_name,
      lastName: decoded.family_name,
      roles: decoded.realm_access?.roles || [],
      role: extractPrimaryRole(decoded.realm_access?.roles || [])
    };
  } catch (error) {
    console.error('Token decode error:', error);
    return null;
  }
};

module.exports = {
  authenticateKeycloak,
  authorizeKeycloakRoles,
  authorizeKeycloakResourceOwnership,
  verifyKeycloakToken,
  getUserFromToken,
  extractPrimaryRole
};