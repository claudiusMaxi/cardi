import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDownIcon, GlobeAltIcon } from '@heroicons/react/24/outline';
import { useLanguage } from '../../i18n/LanguageProvider';

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'default' | 'minimal' | 'icon-only';
  showFlag?: boolean;
}

const languageFlags: Record<string, string> = {
  en: '🇺🇸',
  de: '🇩🇪'
};

const languageNativeNames: Record<string, string> = {
  en: 'English',
  de: 'Deutsch'
};

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  className = '',
  variant = 'default',
  showFlag = true
}) => {
  const { t } = useTranslation('common');
  const { language, setLanguage, availableLanguages, isLoading } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLanguageChange = async (newLanguage: string) => {
    if (newLanguage === language || isLoading) return;

    try {
      await setLanguage(newLanguage as keyof typeof availableLanguages);
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to change language:', error);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent, languageCode: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleLanguageChange(languageCode);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const currentFlag = showFlag ? languageFlags[language] : null;
  const currentLanguageName = languageNativeNames[language] || availableLanguages[language];

  const renderTrigger = () => {
    const baseClasses = `
      inline-flex items-center justify-center rounded-lg transition-colors duration-200 
      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
      ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
    `;

    switch (variant) {
      case 'minimal':
        return (
          <button
            type="button"
            onClick={() => !isLoading && setIsOpen(!isOpen)}
            className={`${baseClasses} px-2 py-1 text-sm text-gray-600 hover:text-gray-900 ${className}`}
            aria-label={t('accessibility.selectLanguage')}
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            disabled={isLoading}
          >
            {currentFlag && <span className="mr-1">{currentFlag}</span>}
            <span className="font-medium">{currentLanguageName}</span>
            <ChevronDownIcon className={`ml-1 h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        );

      case 'icon-only':
        return (
          <button
            type="button"
            onClick={() => !isLoading && setIsOpen(!isOpen)}
            className={`${baseClasses} p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 ${className}`}
            aria-label={`${t('accessibility.currentLanguage')}: ${currentLanguageName}`}
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            disabled={isLoading}
            title={t('accessibility.selectLanguage')}
          >
            {currentFlag ? (
              <span className="text-lg">{currentFlag}</span>
            ) : (
              <GlobeAltIcon className="h-5 w-5" />
            )}
          </button>
        );

      default:
        return (
          <button
            type="button"
            onClick={() => !isLoading && setIsOpen(!isOpen)}
            className={`${baseClasses} px-3 py-2 bg-white border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 ${className}`}
            aria-label={t('accessibility.selectLanguage')}
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            disabled={isLoading}
          >
            <div className="flex items-center">
              {currentFlag && <span className="mr-2">{currentFlag}</span>}
              <span>{currentLanguageName}</span>
              <ChevronDownIcon className={`ml-2 h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </div>
          </button>
        );
    }
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {renderTrigger()}

      {isOpen && (
        <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
          <div
            className="py-1"
            role="listbox"
            aria-label={t('accessibility.selectLanguage')}
          >
            {Object.entries(availableLanguages).map(([code, name]) => {
              const isSelected = code === language;
              const flag = showFlag ? languageFlags[code] : null;
              const nativeName = languageNativeNames[code] || name;

              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleLanguageChange(code)}
                  onKeyDown={(e) => handleKeyDown(e, code)}
                  className={`
                    w-full text-left px-4 py-2 text-sm transition-colors duration-150 
                    focus:outline-none focus:bg-blue-50 focus:text-blue-900
                    ${isSelected 
                      ? 'bg-blue-50 text-blue-900 font-medium' 
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                  role="option"
                  aria-selected={isSelected}
                  disabled={isLoading}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      {flag && <span className="mr-3 text-base">{flag}</span>}
                      <span>{nativeName}</span>
                    </div>
                    {isSelected && (
                      <svg
                        className="h-4 w-4 text-blue-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Loading indicator */}
      {isLoading && variant !== 'icon-only' && (
        <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;