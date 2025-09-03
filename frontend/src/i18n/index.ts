// Main i18n configuration
export { default as i18n } from './config';

// Language provider and hooks
export { LanguageProvider, useLanguage, withLanguage } from './LanguageProvider';

// Types and constants
export { supportedLanguages } from './config';
export type { SupportedLanguage } from './config';

// Re-export commonly used hooks from react-i18next
export { useTranslation, Trans } from 'react-i18next';