import React, { createContext, useContext, ReactNode } from 'react';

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
  const contextValue: KeycloakContextType = {
    user: null,
    loading: false,
    authenticated: false,
    login: () => console.log('login'),
    logout: () => console.log('logout'),
    hasRole: () => false,
    hasAnyRole: () => false,
    token: undefined
  };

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