import React, { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useKeycloak } from '../../contexts/KeycloakContext';

interface ProtectedRouteProps {
  children: ReactNode;
  roles?: string[];
  requireAnyRole?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  roles = [], 
  requireAnyRole = false 
}) => {
  const { authenticated, hasRole, hasAnyRole, loading } = useKeycloak();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/" replace />;
  }

  // Check roles if specified
  if (roles.length > 0) {
    const hasRequiredRole = requireAnyRole 
      ? hasAnyRole(roles)
      : roles.every(role => hasRole(role));
    
    if (!hasRequiredRole) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
            <p className="text-gray-600 mb-4">
              You don't have the required permissions to access this page.
            </p>
            <p className="text-sm text-gray-500">
              Required roles: {roles.join(', ')}
            </p>
            <button 
              onClick={() => window.history.back()} 
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
            >
              Go Back
            </button>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;