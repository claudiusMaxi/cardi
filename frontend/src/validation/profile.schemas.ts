import { z } from 'zod';
import { commonSchemas } from './common.schemas';

// Profile and settings related schemas
export const profileSchemas = {
  // User profile information validation
  profileInfo: z.object({
    firstName: commonSchemas.name,
    lastName: commonSchemas.name,
    email: commonSchemas.email,
    phone: commonSchemas.optionalPhone,
    jobTitle: commonSchemas.optionalShortText,
    company: commonSchemas.optionalShortText,
    department: commonSchemas.optionalShortText,
    bio: commonSchemas.optionalMediumText,
    location: commonSchemas.optionalShortText,
    website: commonSchemas.url,
    profileImage: commonSchemas.fileUpload,
    languagePreference: commonSchemas.languageCode.default('en'),
    timezone: commonSchemas.timezone
  }),

  // Account settings validation
  accountSettings: z.object({
    // Login credentials
    currentPassword: z.string().optional(),
    newPassword: commonSchemas.password.optional(),
    confirmNewPassword: z.string().optional(),
    
    // Two-factor authentication
    twoFactorEnabled: z.boolean().default(false),
    backupCodes: z.array(z.string()).optional(),
    
    // Session management
    sessionTimeout: z.number().int().min(5).max(1440).default(60), // minutes
    allowMultipleSessions: z.boolean().default(true),
    
    // Account status
    accountStatus: z.enum(['active', 'suspended', 'pending_verification']).default('active')
  }).refine(data => {
    // If new password is provided, current password must be provided
    if (data.newPassword && !data.currentPassword) {
      return false;
    }
    // If new password is provided, confirm password must match
    if (data.newPassword && data.newPassword !== data.confirmNewPassword) {
      return false;
    }
    return true;
  }, {
    message: 'Password validation failed',
    path: ['newPassword']
  }),

  // Notification preferences validation
  notificationSettings: z.object({
    // Email notifications
    emailNotifications: z.boolean().default(true),
    marketingEmails: z.boolean().default(false),
    securityAlerts: z.boolean().default(true),
    weeklyDigest: z.boolean().default(true),
    
    // Card-specific notifications
    cardViewNotifications: z.boolean().default(true),
    newCardComments: z.boolean().default(true),
    cardSharedNotifications: z.boolean().default(true),
    analyticsReports: z.boolean().default(false),
    
    // System notifications
    systemUpdates: z.boolean().default(true),
    maintenanceNotices: z.boolean().default(true),
    featureAnnouncements: z.boolean().default(false),
    
    // Frequency settings
    emailFrequency: z.enum(['immediate', 'daily', 'weekly', 'monthly', 'never']).default('daily'),
    digestFrequency: z.enum(['daily', 'weekly', 'monthly', 'never']).default('weekly')
  }),

  // Privacy settings validation
  privacySettings: z.object({
    // Profile visibility
    profileVisibility: z.enum(['public', 'private', 'contacts_only']).default('public'),
    showInDirectory: z.boolean().default(true),
    showOnlineStatus: z.boolean().default(true),
    
    // Contact preferences
    allowDirectContact: z.boolean().default(true),
    allowCardDownload: z.boolean().default(true),
    showContactInfo: z.boolean().default(true),
    
    // Data sharing
    analyticsConsent: z.boolean().default(true),
    marketingConsent: z.boolean().default(false),
    thirdPartySharing: z.boolean().default(false),
    dataProcessingConsent: z.boolean().default(true),
    
    // Search and discovery
    searchEngineIndexing: z.boolean().default(true),
    publicProfileUrl: z.boolean().default(true),
    showInSearchResults: z.boolean().default(true)
  }),

  // Accessibility preferences validation
  accessibilitySettings: z.object({
    // Visual preferences
    theme: commonSchemas.theme.default('auto'),
    highContrast: z.boolean().default(false),
    largeText: z.boolean().default(false),
    reducedMotion: z.boolean().default(false),
    
    // Font preferences
    fontSize: z.enum(['small', 'medium', 'large', 'extra-large']).default('medium'),
    fontFamily: z.enum(['default', 'dyslexic-friendly', 'high-contrast']).default('default'),
    
    // Navigation preferences
    keyboardNavigation: z.boolean().default(false),
    screenReaderOptimized: z.boolean().default(false),
    skipLinks: z.boolean().default(false),
    
    // Interaction preferences
    clickableAreas: z.enum(['normal', 'large', 'extra-large']).default('normal'),
    hoverEffects: z.boolean().default(true),
    animationsEnabled: z.boolean().default(true),
    
    // Audio preferences
    soundEffects: z.boolean().default(false),
    voiceAnnouncements: z.boolean().default(false)
  }),

  // Display preferences validation
  displaySettings: z.object({
    // Layout preferences
    compactMode: z.boolean().default(false),
    sidebarPosition: z.enum(['left', 'right']).default('left'),
    showToolbar: z.boolean().default(true),
    
    // Card display preferences
    defaultCardView: z.enum(['grid', 'list', 'gallery']).default('grid'),
    cardsPerPage: z.number().int().min(6).max(50).default(12),
    showCardPreviews: z.boolean().default(true),
    
    // Date and time preferences
    dateFormat: z.enum(['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']).default('MM/DD/YYYY'),
    timeFormat: z.enum(['12h', '24h']).default('12h'),
    
    // Language and region
    displayLanguage: commonSchemas.languageCode.default('en'),
    numberFormat: z.enum(['US', 'EU', 'UK']).default('US'),
    currency: z.enum(['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD']).default('USD')
  }),

  // Organization settings (for organization members)
  organizationSettings: z.object({
    organizationName: commonSchemas.shortText.optional(),
    department: commonSchemas.optionalShortText,
    jobTitle: commonSchemas.optionalShortText,
    manager: commonSchemas.email.optional().or(z.literal('')),
    
    // Organization-specific preferences
    useOrganizationTheme: z.boolean().default(true),
    shareAnalyticsWithOrg: z.boolean().default(false),
    allowOrgAdminAccess: z.boolean().default(true),
    
    // Team collaboration
    enableTeamFeatures: z.boolean().default(true),
    shareCardTemplates: z.boolean().default(true),
    allowCardCollaboration: z.boolean().default(true)
  }),

  // Integration settings validation
  integrationSettings: z.object({
    // Social media integrations
    linkedinIntegration: z.boolean().default(false),
    googleIntegration: z.boolean().default(false),
    microsoftIntegration: z.boolean().default(false),
    
    // CRM integrations
    salesforceIntegration: z.boolean().default(false),
    hubspotIntegration: z.boolean().default(false),
    
    // Calendar integrations
    googleCalendar: z.boolean().default(false),
    outlookCalendar: z.boolean().default(false),
    
    // File storage integrations
    googleDrive: z.boolean().default(false),
    dropbox: z.boolean().default(false),
    onedrive: z.boolean().default(false),
    
    // Communication integrations
    slackIntegration: z.boolean().default(false),
    teamsIntegration: z.boolean().default(false),
    
    // API access
    enableApiAccess: z.boolean().default(false),
    webhookUrl: commonSchemas.url.optional().or(z.literal(''))
  }),

  // Billing and subscription settings (if applicable)
  billingSettings: z.object({
    // Subscription preferences
    subscriptionType: z.enum(['free', 'pro', 'business', 'enterprise']).default('free'),
    billingCycle: z.enum(['monthly', 'yearly']).default('monthly'),
    autoRenew: z.boolean().default(true),
    
    // Billing information
    billingEmail: commonSchemas.email.optional(),
    companyName: commonSchemas.optionalShortText,
    taxId: commonSchemas.optionalShortText,
    
    // Payment preferences
    invoiceDelivery: z.enum(['email', 'postal', 'both']).default('email'),
    paymentReminders: z.boolean().default(true)
  }),

  // Security settings validation
  securitySettings: z.object({
    // Login security
    passwordRequirements: z.object({
      minLength: z.number().int().min(8).max(128).default(8),
      requireUppercase: z.boolean().default(true),
      requireNumbers: z.boolean().default(true),
      requireSymbols: z.boolean().default(false)
    }),
    
    // Session security
    loginNotifications: z.boolean().default(true),
    unusualActivityAlerts: z.boolean().default(true),
    sessionLogging: z.boolean().default(true),
    
    // Device management
    trustedDevices: z.array(z.object({
      id: z.string(),
      name: z.string(),
      lastUsed: z.string(),
      trusted: z.boolean()
    })).optional(),
    
    // IP restrictions
    allowedIpRanges: z.array(z.string()).optional(),
    blockSuspiciousIps: z.boolean().default(true)
  }),

  // Data management settings validation
  dataSettings: z.object({
    // Backup preferences
    autoBackup: z.boolean().default(true),
    backupFrequency: z.enum(['daily', 'weekly', 'monthly']).default('weekly'),
    backupLocation: z.enum(['cloud', 'local', 'both']).default('cloud'),
    
    // Data retention
    retentionPeriod: z.number().int().min(30).max(2555).default(365), // days
    deleteInactiveData: z.boolean().default(false),
    
    // Export preferences
    exportFormat: z.enum(['json', 'csv', 'xml']).default('json'),
    includeImages: z.boolean().default(true),
    includeAnalytics: z.boolean().default(false)
  })
};

// Type definitions for TypeScript
export type ProfileInfoData = z.infer<typeof profileSchemas.profileInfo>;
export type AccountSettingsData = z.infer<typeof profileSchemas.accountSettings>;
export type NotificationSettingsData = z.infer<typeof profileSchemas.notificationSettings>;
export type PrivacySettingsData = z.infer<typeof profileSchemas.privacySettings>;
export type AccessibilitySettingsData = z.infer<typeof profileSchemas.accessibilitySettings>;
export type DisplaySettingsData = z.infer<typeof profileSchemas.displaySettings>;
export type OrganizationSettingsData = z.infer<typeof profileSchemas.organizationSettings>;
export type IntegrationSettingsData = z.infer<typeof profileSchemas.integrationSettings>;
export type BillingSettingsData = z.infer<typeof profileSchemas.billingSettings>;
export type SecuritySettingsData = z.infer<typeof profileSchemas.securitySettings>;
export type DataSettingsData = z.infer<typeof profileSchemas.dataSettings>;