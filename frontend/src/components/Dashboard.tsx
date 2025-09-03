import React from 'react';
import { useKeycloak } from '../contexts/KeycloakContext';

const Dashboard: React.FC = () => {
  const { user, hasRole } = useKeycloak();

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-6">
                Welcome to CardFlow Dashboard
              </h1>
              
              {/* User Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
                <h2 className="text-lg font-medium text-blue-900 mb-2">Your Profile</h2>
                <div className="text-sm text-blue-700">
                  <p><strong>Name:</strong> {user.firstName} {user.lastName}</p>
                  <p><strong>Email:</strong> {user.email}</p>
                  <p><strong>Username:</strong> {user.username}</p>
                  <p><strong>User ID:</strong> {user.id}</p>
                </div>
              </div>

              {/* Roles */}
              <div className="mb-6">
                <h2 className="text-lg font-medium text-gray-900 mb-2">Your Roles</h2>
                <div className="flex flex-wrap gap-2">
                  {user.roles.map((role) => (
                    <span
                      key={role}
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        role === 'super_admin' ? 'bg-red-100 text-red-800' :
                        role === 'org_admin' ? 'bg-yellow-100 text-yellow-800' :
                        role === 'user' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {role.replace('_', ' ').toUpperCase()}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">My Business Cards</h3>
                  <p className="text-gray-600 mb-4">Create and manage your digital business cards</p>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm">
                    View Cards
                  </button>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Create New Card</h3>
                  <p className="text-gray-600 mb-4">Design a new business card from templates</p>
                  <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm">
                    Create Card
                  </button>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics</h3>
                  <p className="text-gray-600 mb-4">View engagement statistics for your cards</p>
                  <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm">
                    View Analytics
                  </button>
                </div>

                {hasRole('super_admin') && (
                  <div className="bg-white border border-red-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <h3 className="text-lg font-medium text-red-900 mb-2">Admin Panel</h3>
                    <p className="text-red-600 mb-4">Manage users and system settings</p>
                    <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm">
                      Admin Panel
                    </button>
                  </div>
                )}

                {hasRole('org_admin') && (
                  <div className="bg-white border border-yellow-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <h3 className="text-lg font-medium text-yellow-900 mb-2">Organization</h3>
                    <p className="text-yellow-600 mb-4">Manage your organization settings</p>
                    <button className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-md text-sm">
                      Manage Org
                    </button>
                  </div>
                )}
              </div>

              {/* Quick Stats */}
              <div className="mt-8 bg-gray-50 rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Stats</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">0</div>
                    <div className="text-sm text-gray-500">Business Cards</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">0</div>
                    <div className="text-sm text-gray-500">Total Views</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">0</div>
                    <div className="text-sm text-gray-500">Shares</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;