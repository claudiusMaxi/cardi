import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import Keycloak from 'keycloak-js';
import { initKeycloak, getKeycloak, getUserInfo, isAuthenticated } from '../services/keycloak';

// User interface
export interface User {
  id?: string;
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  roles: string[];
  authenticated: boolean;
}

// Context interface
interface KeycloakContextType {
  keycloak: Keycloak | null;
  user: User | null;
  loading: boolean;
  authenticated: boolean;
  login: () => void;
  logout: () => void;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  token: string | undefined;
}

// Create context
const KeycloakContext = createContext<KeycloakContextType | undefined>(undefined);

// Provider props
interface KeycloakProviderProps {
  children: ReactNode;
}

// Keycloak provider component
export const KeycloakProvider: React.FC<KeycloakProviderProps> = ({ children }) => {
  const [keycloak, setKeycloak] = useState<Keycloak | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        console.log('Initializing Keycloak...');
        const keycloakInstance = await initKeycloak();
        setKeycloak(keycloakInstance);
        
        const isAuth = isAuthenticated();
        setAuthenticated(isAuth);
        
        if (isAuth) {
          const userInfo = getUserInfo();
          setUser(userInfo);
          console.log('User authenticated:', userInfo);
        } else {
          console.log('User not authenticated');
        }
      } catch (error) {
        console.error('Keycloak initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const login = async () => {
    if (keycloak) {
      try {
        await keycloak.login({
          redirectUri: window.location.origin + '/dashboard'
        });
      } catch (error) {
        console.error('Login error:', error);
      }
    }
  };

  const logout = async () => {
    if (keycloak) {
      try {
        await keycloak.logout({
          redirectUri: window.location.origin
        });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
  };

  const hasRole = (role: string): boolean => {
    return user?.roles?.includes(role) || false;
  };

  const hasAnyRole = (roles: string[]): boolean => {
    return roles.some(role => user?.roles?.includes(role)) || false;
  };

  const contextValue: KeycloakContextType = {
    keycloak,
    user,
    loading,
    authenticated,
    login,
    logout,
    hasRole,
    hasAnyRole,
    token: keycloak?.token
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <KeycloakContext.Provider value={contextValue}>
      {children}
    </KeycloakContext.Provider>
  );
};

// Hook to use Keycloak context
export const useKeycloak = (): KeycloakContextType => {
  const context = useContext(KeycloakContext);
  if (context === undefined) {
    throw new Error('useKeycloak must be used within a KeycloakProvider');
  }
  return context;
};

export default KeycloakContext;