import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';

export const supportedLanguages = {
  en: 'English',
  de: 'Deutsch'
} as const;

export type SupportedLanguage = keyof typeof supportedLanguages;

i18n
  // Load translation using http backend
  .use(Backend)
  // Detect user language
  .use(LanguageDetector)
  // Pass the i18n instance to react-i18next
  .use(initReactI18next)
  // Initialize i18next
  .init({
    // Fallback language
    fallbackLng: 'en',
    // Supported languages
    supportedLngs: Object.keys(supportedLanguages),
    
    // Debug mode (disable in production)
    debug: process.env.NODE_ENV === 'development',
    
    // Language detection options
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      lookupLocalStorage: 'i18nextLng',
      caches: ['localStorage'],
    },
    
    // Backend configuration
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
      addPath: '/locales/{{lng}}/{{ns}}.json',
    },
    
    // React-i18next options
    react: {
      // Wait for translations to be loaded before rendering
      useSuspense: false,
      // Bind i18n instance to component
      bindI18n: 'languageChanged',
      // Bind i18nStore to component
      bindI18nStore: '',
      // When component updates
      transEmptyNodeValue: '',
      // Trans component default props
      transSupportBasicHtmlNodes: true,
      transKeepBasicHtmlNodesFor: ['br', 'strong', 'i', 'p'],
    },
    
    // Interpolation options
    interpolation: {
      escapeValue: false, // React already escapes
      formatSeparator: ',',
      format: function(value, format, lng) {
        if (format === 'uppercase') return value.toUpperCase();
        if (format === 'lowercase') return value.toLowerCase();
        if (format === 'capitalize') return value.charAt(0).toUpperCase() + value.slice(1);
        
        // Date formatting
        if (value instanceof Date) {
          if (format === 'short') {
            return new Intl.DateTimeFormat(lng).format(value);
          }
          if (format === 'long') {
            return new Intl.DateTimeFormat(lng, { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            }).format(value);
          }
          if (format === 'time') {
            return new Intl.DateTimeFormat(lng, { 
              hour: '2-digit', 
              minute: '2-digit' 
            }).format(value);
          }
        }
        
        // Number formatting
        if (typeof value === 'number') {
          if (format === 'currency') {
            return new Intl.NumberFormat(lng, { 
              style: 'currency', 
              currency: 'EUR' 
            }).format(value);
          }
          if (format === 'percent') {
            return new Intl.NumberFormat(lng, { 
              style: 'percent' 
            }).format(value);
          }
        }
        
        return value;
      }
    },
    
    // Namespaces
    ns: ['common', 'cards', 'auth', 'dashboard', 'admin', 'validation'],
    defaultNS: 'common',
    
    // Key separator
    keySeparator: '.',
    nsSeparator: ':',
    
    // Pluralization
    pluralSeparator: '_',
    contextSeparator: '_',
    
    // Save missing translations
    saveMissing: process.env.NODE_ENV === 'development',
    
    // Return empty string for missing keys in production
    returnEmptyString: process.env.NODE_ENV === 'production',
  });

export default i18n;