import React, { createContext, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SupportedLanguage, supportedLanguages } from './config';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
  availableLanguages: typeof supportedLanguages;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: React.ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const { i18n } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [language, setLanguageState] = useState<SupportedLanguage>('en');

  useEffect(() => {
    const initializeLanguage = async () => {
      try {
        // Wait for i18n to be initialized
        if (!i18n.isInitialized) {
          await new Promise<void>((resolve) => {
            const checkInit = () => {
              if (i18n.isInitialized) {
                resolve();
              } else {
                setTimeout(checkInit, 50);
              }
            };
            checkInit();
          });
        }

        const currentLang = i18n.language as SupportedLanguage;
        
        // Ensure the current language is supported
        if (Object.keys(supportedLanguages).includes(currentLang)) {
          setLanguageState(currentLang);
        } else {
          // Fallback to English if current language is not supported
          await i18n.changeLanguage('en');
          setLanguageState('en');
        }

        // Update HTML lang attribute for accessibility
        document.documentElement.lang = currentLang;
        
      } catch (error) {
        console.error('Failed to initialize language:', error);
        // Fallback to English
        setLanguageState('en');
        document.documentElement.lang = 'en';
      } finally {
        setIsLoading(false);
      }
    };

    initializeLanguage();

    // Listen for language changes
    const handleLanguageChange = (lng: string) => {
      const newLang = lng as SupportedLanguage;
      if (Object.keys(supportedLanguages).includes(newLang)) {
        setLanguageState(newLang);
        document.documentElement.lang = newLang;
        
        // Save to localStorage
        localStorage.setItem('i18nextLng', newLang);
        
        // Update user preference in backend if user is logged in
        updateUserLanguagePreference(newLang).catch(console.error);
      }
    };

    i18n.on('languageChanged', handleLanguageChange);

    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, [i18n]);

  const setLanguage = async (lang: SupportedLanguage): Promise<void> => {
    try {
      setIsLoading(true);
      await i18n.changeLanguage(lang);
      
      // The languageChanged event will handle the rest
    } catch (error) {
      console.error('Failed to change language:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserLanguagePreference = async (lang: SupportedLanguage): Promise<void> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      await fetch('/api/users/language', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ language: lang }),
      });
    } catch (error) {
      // Silent fail - language preference update is not critical
      console.warn('Failed to update user language preference:', error);
    }
  };

  const contextValue: LanguageContextType = {
    language,
    setLanguage,
    availableLanguages: supportedLanguages,
    isLoading,
  };

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Higher-order component for class components
export const withLanguage = <P extends object>(
  Component: React.ComponentType<P & { language: LanguageContextType }>
) => {
  const WrappedComponent = (props: P) => {
    const language = useLanguage();
    return <Component {...props} language={language} />;
  };
  
  WrappedComponent.displayName = `withLanguage(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
};