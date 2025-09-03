import React from 'react';
import { ArrowPathIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { usePWA } from '../../hooks/usePWA';

export const UpdatePrompt: React.FC = () => {
  const { updateAvailable, updateApp } = usePWA();
  const [isUpdating, setIsUpdating] = React.useState(false);
  const [isDismissed, setIsDismissed] = React.useState(false);

  if (!updateAvailable || isDismissed) {
    return null;
  }

  const handleUpdate = async () => {
    setIsUpdating(true);
    try {
      await updateApp();
    } catch (error) {
      console.error('Update failed:', error);
      setIsUpdating(false);
    }
  };

  const handleDismiss = () => {
    setIsDismissed(true);
  };

  return (
    <div className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50">
      <div className="bg-blue-600 text-white p-4 rounded-lg shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <ArrowPathIcon className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-sm mb-1">
                Update Available
              </h3>
              <p className="text-sm text-blue-100 mb-3">
                A new version of Cardi is available with improvements and bug fixes.
              </p>
              
              <div className="flex space-x-2">
                <button
                  onClick={handleUpdate}
                  disabled={isUpdating}
                  className="inline-flex items-center px-3 py-1.5 bg-white text-blue-600 text-xs font-medium rounded-md hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isUpdating ? (
                    <>
                      <div className="w-3 h-3 border border-blue-600 border-t-transparent rounded-full animate-spin mr-1.5" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <ArrowPathIcon className="w-3 h-3 mr-1.5" />
                      Update Now
                    </>
                  )}
                </button>
                
                <button
                  onClick={handleDismiss}
                  className="text-xs font-medium text-blue-100 hover:text-white px-3 py-1.5 transition-colors"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
          
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 text-blue-200 hover:text-white ml-2"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};