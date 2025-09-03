import React, { useState } from 'react';
import { 
  PlusIcon, 
  CreditCardIcon, 
  QrCodeIcon, 
  ShareIcon,
  ChartBarIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';

interface ActionButton {
  icon: React.ComponentType<any>;
  label: string;
  href?: string;
  onClick?: () => void;
  color: string;
}

export const FloatingActionButton: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  const actions: ActionButton[] = [
    {
      icon: CreditCardIcon,
      label: 'Create Card',
      href: '/cards/new',
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      icon: QrCodeIcon,
      label: 'Share Card',
      onClick: () => {
        // Open share dialog for most recent card
        console.log('Share card');
      },
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      icon: ChartBarIcon,
      label: 'View Analytics',
      href: '/dashboard',
      color: 'bg-purple-500 hover:bg-purple-600'
    },
    {
      icon: ShareIcon,
      label: 'Social Share',
      onClick: () => {
        // Open social sharing options
        console.log('Social share');
      },
      color: 'bg-pink-500 hover:bg-pink-600'
    }
  ];

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Action Buttons */}
      <div className={`space-y-3 mb-4 transition-all duration-300 ${
        isExpanded ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
      }`}>
        {actions.map((action, index) => (
          <div
            key={action.label}
            className={`transform transition-all duration-300 delay-${index * 50}`}
            style={{
              transitionDelay: isExpanded ? `${index * 50}ms` : `${(actions.length - index) * 50}ms`
            }}
          >
            {action.href ? (
              <Link
                to={action.href}
                className={`flex items-center space-x-3 px-4 py-3 text-white rounded-full shadow-lg transition-all hover:shadow-xl hover:scale-105 ${action.color}`}
                onClick={() => setIsExpanded(false)}
              >
                <action.icon className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium whitespace-nowrap">{action.label}</span>
              </Link>
            ) : (
              <button
                onClick={() => {
                  action.onClick?.();
                  setIsExpanded(false);
                }}
                className={`flex items-center space-x-3 px-4 py-3 text-white rounded-full shadow-lg transition-all hover:shadow-xl hover:scale-105 ${action.color}`}
              >
                <action.icon className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium whitespace-nowrap">{action.label}</span>
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Main FAB */}
      <button
        onClick={toggleExpanded}
        className={`w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:shadow-xl hover:scale-110 ${
          isExpanded ? 'rotate-45' : 'rotate-0'
        }`}
        aria-label={isExpanded ? 'Close quick actions' : 'Open quick actions'}
      >
        {isExpanded ? (
          <XMarkIcon className="w-6 h-6" />
        ) : (
          <PlusIcon className="w-6 h-6" />
        )}
      </button>

      {/* Backdrop */}
      {isExpanded && (
        <div 
          className="fixed inset-0 -z-10"
          onClick={() => setIsExpanded(false)}
        />
      )}
    </div>
  );
};