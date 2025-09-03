import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  HomeIcon,
  CreditCardIcon,
  PlusIcon,
  UserIcon,
  ChartBarIcon,
  UsersIcon,
  Cog6ToothIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const isActive = (path: string) => location.pathname === path;

  const menuItems = [
    { path: '/dashboard', icon: HomeIcon, label: 'Dashboard' },
    { path: '/cards', icon: CreditCardIcon, label: 'My Cards' },
    { path: '/cards/new', icon: PlusIcon, label: 'Create Card' },
    { path: '/profile', icon: UserIcon, label: 'Profile' },
    { path: '/gdpr', icon: ShieldCheckIcon, label: 'Privacy & Data' },
  ];

  const adminItems = [
    { path: '/admin', icon: ChartBarIcon, label: 'Admin Dashboard' },
    { path: '/admin/users', icon: UsersIcon, label: 'Users' },
    { path: '/admin/analytics', icon: ChartBarIcon, label: 'Analytics' },
  ];

  const isAdmin = user.role === 'super_admin' || user.role === 'org_admin';

  return (
    <aside className="fixed top-16 left-0 z-40 w-64 h-screen transition-transform -translate-x-full lg:translate-x-0">
      <div className="h-full px-3 py-4 overflow-y-auto glass-card rounded-none">
        <ul className="space-y-2 font-medium">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex items-center p-2 rounded-lg transition-colors ${
                  isActive(item.path)
                    ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-500'
                    : 'text-gray-700 hover:bg-white/50'
                }`}
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </Link>
            </li>
          ))}

          {isAdmin && (
            <>
              <li className="pt-4 mt-4 border-t border-gray-200">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Administration
                </span>
              </li>
              {adminItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center p-2 rounded-lg transition-colors ${
                      isActive(item.path)
                        ? 'bg-red-100 text-red-700 border-r-2 border-red-500'
                        : 'text-gray-700 hover:bg-white/50'
                    }`}
                  >
                    <item.icon className="w-5 h-5 mr-3" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </>
          )}
        </ul>

        {/* User info at bottom */}
        <div className="absolute bottom-4 left-3 right-3 glass-card p-3 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-xs">
                {user.firstName.charAt(0)}{user.lastName.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-gray-500 capitalize">
                {user.role.replace('_', ' ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};