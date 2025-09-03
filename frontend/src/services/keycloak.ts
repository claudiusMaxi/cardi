import Keycloak, { KeycloakConfig, KeycloakInitOptions } from 'keycloak-js';

// Keycloak instance
let keycloak: Keycloak | null = null;

// Keycloak configuration
const keycloakConfig: KeycloakConfig = {
  url: process.env.REACT_APP_KEYCLOAK_URL || 'http://localhost:8080',
  realm: process.env.REACT_APP_KEYCLOAK_REALM || 'cardflow',
  clientId: process.env.REACT_APP_KEYCLOAK_CLIENT_ID || 'cardflow-frontend'
};

// Initialize Keycloak
const initKeycloak = async (): Promise<Keycloak> => {
  if (keycloak) {
    return keycloak;
  }

  keycloak = new Keycloak(keycloakConfig);

  const initOptions: KeycloakInitOptions = {
    onLoad: 'check-sso',
    silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
    checkLoginIframe: false,
    pkceMethod: 'S256'
  };

  try {
    const authenticated = await keycloak.init(initOptions);
    
    // Set up token refresh
    if (authenticated) {
      setInterval(() => {
        keycloak?.updateToken(70).then((refreshed) => {
          if (refreshed) {
            console.log('Token refreshed');
          } else {
            console.log('Token still valid');
          }
        }).catch(() => {
          console.log('Failed to refresh token');
        });
      }, 60000); // Check every minute
    }

    return keycloak;
  } catch (error) {
    console.error('Keycloak initialization failed:', error);
    throw error;
  }
};

// Get Keycloak instance
const getKeycloak = (): Keycloak | null => {
  return keycloak;
};

// Login
const login = async (): Promise<void> => {
  if (!keycloak) {
    throw new Error('Keycloak not initialized');
  }
  
  await keycloak.login({
    redirectUri: window.location.origin + '/dashboard'
  });
};

// Register
const register = async (): Promise<void> => {
  if (!keycloak) {
    throw new Error('Keycloak not initialized');
  }
  
  await keycloak.register({
    redirectUri: window.location.origin + '/dashboard'
  });
};

// Logout
const logout = async (): Promise<void> => {
  if (!keycloak) {
    throw new Error('Keycloak not initialized');
  }
  
  await keycloak.logout({
    redirectUri: window.location.origin
  });
};

// Get user info
const getUserInfo = () => {
  if (!keycloak?.authenticated) {
    return null;
  }

  return {
    id: keycloak.tokenParsed?.sub,
    username: keycloak.tokenParsed?.preferred_username,
    email: keycloak.tokenParsed?.email,
    firstName: keycloak.tokenParsed?.given_name,
    lastName: keycloak.tokenParsed?.family_name,
    fullName: keycloak.tokenParsed?.name,
    roles: keycloak.tokenParsed?.realm_access?.roles || [],
    authenticated: keycloak.authenticated
  };
};

// Check if user has role
const hasRole = (role: string): boolean => {
  if (!keycloak?.authenticated) {
    return false;
  }
  
  const roles = keycloak.tokenParsed?.realm_access?.roles || [];
  return roles.includes(role);
};

// Check if user has any of the roles
const hasAnyRole = (roles: string[]): boolean => {
  if (!keycloak?.authenticated) {
    return false;
  }
  
  const userRoles = keycloak.tokenParsed?.realm_access?.roles || [];
  return roles.some(role => userRoles.includes(role));
};

// Get access token
const getToken = (): string | undefined => {
  return keycloak?.token;
};

// Check if authenticated
const isAuthenticated = (): boolean => {
  return keycloak?.authenticated || false;
};

// Get user roles
const getUserRoles = (): string[] => {
  if (!keycloak?.authenticated) {
    return [];
  }
  
  return keycloak.tokenParsed?.realm_access?.roles || [];
};

// Account management
const accountManagement = (): void => {
  if (!keycloak) {
    throw new Error('Keycloak not initialized');
  }
  
  keycloak.accountManagement();
};

// Update token
const updateToken = (minValidity: number = 5): Promise<boolean> => {
  if (!keycloak) {
    return Promise.reject('Keycloak not initialized');
  }
  
  return keycloak.updateToken(minValidity);
};

export {
  initKeycloak,
  getKeycloak,
  login,
  register,
  logout,
  getUserInfo,
  hasRole,
  hasAnyRole,
  getToken,
  isAuthenticated,
  getUserRoles,
  accountManagement,
  updateToken
};

export default {
  initKeycloak,
  getKeycloak,
  login,
  register,
  logout,
  getUserInfo,
  hasRole,
  hasAnyRole,
  getToken,
  isAuthenticated,
  getUserRoles,
  accountManagement,
  updateToken
};