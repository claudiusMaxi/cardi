import React, { useState, useEffect } from 'react';
import { WifiIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { usePWA } from '../../hooks/usePWA';

export const OfflineIndicator: React.FC = () => {
  const { isOnline } = usePWA();
  const [showOfflineToast, setShowOfflineToast] = useState(false);
  const [showOnlineToast, setShowOnlineToast] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    if (!isOnline && !wasOffline) {
      // Just went offline
      setShowOfflineToast(true);
      setWasOffline(true);
      
      // Hide toast after 5 seconds
      setTimeout(() => {
        setShowOfflineToast(false);
      }, 5000);
    } else if (isOnline && wasOffline) {
      // Just came back online
      setShowOnlineToast(true);
      setWasOffline(false);
      setShowOfflineToast(false);
      
      // Hide toast after 3 seconds
      setTimeout(() => {
        setShowOnlineToast(false);
      }, 3000);
    }
  }, [isOnline, wasOffline]);

  return (
    <>
      {/* Persistent offline indicator */}
      {!isOnline && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-yellow-500 text-white text-center py-2 text-sm font-medium">
          <div className="flex items-center justify-center space-x-2">
            <ExclamationTriangleIcon className="w-4 h-4" />
            <span>You're offline. Some features may be limited.</span>
          </div>
        </div>
      )}

      {/* Offline toast notification */}
      {showOfflineToast && (
        <div className="fixed top-20 right-4 z-50 animate-slide-in-right">
          <div className="bg-yellow-500 text-white px-4 py-3 rounded-lg shadow-lg">
            <div className="flex items-center space-x-2">
              <ExclamationTriangleIcon className="w-5 h-5 flex-shrink-0" />
              <div>
                <p className="font-medium">You're now offline</p>
                <p className="text-sm opacity-90">Your changes will sync when you're back online</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Online toast notification */}
      {showOnlineToast && (
        <div className="fixed top-20 right-4 z-50 animate-slide-in-right">
          <div className="bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg">
            <div className="flex items-center space-x-2">
              <WifiIcon className="w-5 h-5 flex-shrink-0" />
              <div>
                <p className="font-medium">You're back online!</p>
                <p className="text-sm opacity-90">Syncing your changes...</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};