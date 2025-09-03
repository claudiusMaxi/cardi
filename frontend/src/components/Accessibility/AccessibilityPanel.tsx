import React, { useState } from 'react';
import { 
  EyeIcon, 
  SpeakerWaveIcon, 
  AdjustmentsHorizontalIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
  Bars3Icon,
  PaintBrushIcon
} from '@heroicons/react/24/outline';
import { useAccessibility } from '../../hooks/useAccessibility';

export const AccessibilityPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { 
    settings, 
    updateSetting, 
    resetSettings, 
    fontSize, 
    setFontSize,
    announceToScreenReader 
  } = useAccessibility();

  const togglePanel = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      announceToScreenReader('Accessibility panel opened');
    }
  };

  const handleSettingChange = (key: keyof typeof settings, value: boolean) => {
    updateSetting(key, value);
    announceToScreenReader(`${key.replace(/([A-Z])/g, ' $1').toLowerCase()} ${value ? 'enabled' : 'disabled'}`);
  };

  const handleFontSizeChange = (size: typeof fontSize) => {
    setFontSize(size);
    announceToScreenReader(`Font size changed to ${size}`);
  };

  const handleReset = () => {
    resetSettings();
    setFontSize('normal');
    announceToScreenReader('Accessibility settings reset to defaults');
  };

  return (
    <>
      {/* Accessibility Toggle Button */}
      <button
        onClick={togglePanel}
        className="fixed left-4 top-1/2 -translate-y-1/2 z-50 w-12 h-12 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-4 focus:ring-blue-300"
        aria-label="Open accessibility settings"
        aria-expanded={isOpen}
        aria-controls="accessibility-panel"
      >
        <AdjustmentsHorizontalIcon className="w-6 h-6 mx-auto" />
      </button>

      {/* Accessibility Panel */}
      {isOpen && (
        <div
          id="accessibility-panel"
          className="fixed inset-0 z-40 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="accessibility-panel-title"
        >
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
            onClick={togglePanel}
          />
          
          {/* Panel */}
          <div className="absolute left-0 top-0 h-full w-full max-w-sm bg-white shadow-2xl overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 id="accessibility-panel-title" className="text-2xl font-bold text-gray-900">
                  Accessibility Settings
                </h2>
                <button
                  onClick={togglePanel}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-label="Close accessibility panel"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>

              {/* Quick Actions */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleSettingChange('highContrast', !settings.highContrast)}
                    className={`p-3 rounded-lg border-2 transition-colors text-center ${
                      settings.highContrast
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    aria-pressed={settings.highContrast}
                  >
                    <EyeIcon className="w-6 h-6 mx-auto mb-1" />
                    <span className="text-sm font-medium">High Contrast</span>
                  </button>

                  <button
                    onClick={() => handleSettingChange('reducedMotion', !settings.reducedMotion)}
                    className={`p-3 rounded-lg border-2 transition-colors text-center ${
                      settings.reducedMotion
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    aria-pressed={settings.reducedMotion}
                  >
                    <Bars3Icon className="w-6 h-6 mx-auto mb-1" />
                    <span className="text-sm font-medium">Reduce Motion</span>
                  </button>

                  <button
                    onClick={() => handleSettingChange('largeText', !settings.largeText)}
                    className={`p-3 rounded-lg border-2 transition-colors text-center ${
                      settings.largeText
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    aria-pressed={settings.largeText}
                  >
                    <MagnifyingGlassIcon className="w-6 h-6 mx-auto mb-1" />
                    <span className="text-sm font-medium">Large Text</span>
                  </button>

                  <button
                    onClick={() => handleSettingChange('colorBlindFriendly', !settings.colorBlindFriendly)}
                    className={`p-3 rounded-lg border-2 transition-colors text-center ${
                      settings.colorBlindFriendly
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    aria-pressed={settings.colorBlindFriendly}
                  >
                    <PaintBrushIcon className="w-6 h-6 mx-auto mb-1" />
                    <span className="text-sm font-medium">Color Blind</span>
                  </button>
                </div>
              </div>

              {/* Font Size */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Font Size</h3>
                <div className="space-y-2">
                  {[
                    { value: 'normal', label: 'Normal' },
                    { value: 'large', label: 'Large' },
                    { value: 'extra-large', label: 'Extra Large' }
                  ].map(({ value, label }) => (
                    <label key={value} className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="fontSize"
                        value={value}
                        checked={fontSize === value}
                        onChange={() => handleFontSizeChange(value as typeof fontSize)}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className={`font-medium ${
                        value === 'normal' ? 'text-base' : 
                        value === 'large' ? 'text-lg' : 'text-xl'
                      }`}>
                        {label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Advanced Settings */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Advanced Settings</h3>
                <div className="space-y-4">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.focusVisible}
                      onChange={(e) => handleSettingChange('focusVisible', e.target.checked)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 rounded"
                    />
                    <div>
                      <span className="font-medium">Enhanced Focus Indicators</span>
                      <p className="text-sm text-gray-500">More visible focus outlines for keyboard navigation</p>
                    </div>
                  </label>

                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.screenReaderOptimized}
                      onChange={(e) => handleSettingChange('screenReaderOptimized', e.target.checked)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 rounded"
                    />
                    <div>
                      <span className="font-medium">Screen Reader Optimized</span>
                      <p className="text-sm text-gray-500">Enhanced experience for screen reader users</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Keyboard Shortcuts */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Keyboard Shortcuts</h3>
                <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-2">
                  <div className="flex justify-between">
                    <span>Toggle accessibility panel:</span>
                    <kbd className="px-2 py-1 bg-gray-200 rounded">Alt + A</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>Navigate cards:</span>
                    <kbd className="px-2 py-1 bg-gray-200 rounded">Arrow Keys</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>Activate element:</span>
                    <kbd className="px-2 py-1 bg-gray-200 rounded">Enter / Space</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>Skip to main content:</span>
                    <kbd className="px-2 py-1 bg-gray-200 rounded">Tab</kbd>
                  </div>
                </div>
              </div>

              {/* Reset Button */}
              <div className="pt-6 border-t border-gray-200">
                <button
                  onClick={handleReset}
                  className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                >
                  Reset All Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};