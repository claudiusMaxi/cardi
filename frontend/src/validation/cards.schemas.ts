import { z } from 'zod';
import { commonSchemas } from './common.schemas';

// Business card related schemas
export const cardsSchemas = {
  // Social media links validation
  socialLinks: z.object({
    twitter: commonSchemas.socialHandle,
    linkedin: commonSchemas.url,
    github: commonSchemas.socialHandle,
    instagram: commonSchemas.socialHandle,
    facebook: commonSchemas.url,
    youtube: commonSchemas.url,
    tiktok: commonSchemas.socialHandle,
    snapchat: commonSchemas.socialHandle,
    whatsapp: commonSchemas.optionalPhone,
    telegram: commonSchemas.socialHandle,
    discord: commonSchemas.socialHandle,
    pinterest: commonSchemas.socialHandle,
    behance: commonSchemas.url,
    dribbble: commonSchemas.url,
    website: commonSchemas.url,
    portfolio: commonSchemas.url,
    blog: commonSchemas.url,
    medium: commonSchemas.url
  }).optional(),

  // Address information validation
  address: z.object({
    street: commonSchemas.optionalShortText,
    city: commonSchemas.optionalShortText,
    state: commonSchemas.optionalShortText,
    country: commonSchemas.countryCode,
    postalCode: z.string().max(20).optional().or(z.literal('')),
    displayAddress: commonSchemas.optionalMediumText // Formatted address for display
  }).optional(),

  // Color customization validation
  colors: z.object({
    primary: commonSchemas.color,
    secondary: commonSchemas.color,
    accent: commonSchemas.color,
    background: commonSchemas.color,
    text: commonSchemas.color
  }).optional(),

  // Business hours validation
  businessHours: z.array(z.object({
    day: z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
    open: commonSchemas.time,
    close: commonSchemas.time,
    closed: z.boolean().default(false)
  })).max(7).optional(),

  // Custom field validation
  customField: z.object({
    id: z.string().optional(), // For editing existing fields
    label: commonSchemas.shortText,
    value: commonSchemas.mediumText,
    type: z.enum(['text', 'url', 'email', 'phone']).default('text'),
    icon: z.string().max(50).optional(),
    order: z.number().int().min(0).optional()
  }),

  // Create/Edit card form validation
  cardForm: z.object({
    // Basic information
    title: commonSchemas.shortText,
    templateId: commonSchemas.uuid,
    slug: commonSchemas.optionalSlug,
    
    // Personal/Business information
    name: commonSchemas.shortText,
    jobTitle: commonSchemas.optionalShortText,
    company: commonSchemas.optionalShortText,
    department: commonSchemas.optionalShortText,
    
    // Contact information
    email: commonSchemas.email.optional().or(z.literal('')),
    phone: commonSchemas.optionalPhone,
    website: commonSchemas.url,
    
    // Address
    address: z.lazy(() => cardsSchemas.address),
    
    // Additional information
    bio: commonSchemas.optionalMediumText,
    tagline: commonSchemas.optionalShortText,
    skills: commonSchemas.stringArray,
    languages: z.array(commonSchemas.languageCode).max(10).optional(),
    
    // Social media
    socialLinks: z.lazy(() => cardsSchemas.socialLinks),
    
    // Visual customization
    colors: z.lazy(() => cardsSchemas.colors),
    profileImage: commonSchemas.fileUpload,
    logo: commonSchemas.fileUpload,
    
    // Business information
    businessHours: z.lazy(() => cardsSchemas.businessHours),
    customFields: z.array(z.lazy(() => cardsSchemas.customField)).max(10).optional(),
    
    // Settings
    isPublic: commonSchemas.boolean.default(true),
    isActive: commonSchemas.boolean.default(true),
    analyticsEnabled: commonSchemas.boolean.default(false),
    
    // SEO settings
    seoTitle: commonSchemas.optionalShortText,
    seoDescription: commonSchemas.optionalMediumText,
    seoKeywords: commonSchemas.stringArray
  }),

  // Card search form validation
  cardSearch: z.object({
    query: z.string().max(200).optional(),
    templateId: commonSchemas.uuid.optional(),
    tags: commonSchemas.stringArray,
    dateFrom: commonSchemas.optionalDate,
    dateTo: commonSchemas.optionalDate,
    isPublic: z.boolean().optional(),
    sortBy: z.enum(['created_at', 'updated_at', 'title', 'view_count']).default('updated_at'),
    sortOrder: z.enum(['asc', 'desc']).default('desc')
  }),

  // Bulk card operations validation
  bulkCardOperation: z.object({
    cardIds: z.array(commonSchemas.uuid).min(1, 'Please select at least one card'),
    operation: z.enum(['activate', 'deactivate', 'delete', 'duplicate', 'export'], {
      errorMap: () => ({ message: 'Please select a valid operation' })
    }),
    confirmOperation: z.boolean().refine(val => val === true, {
      message: 'Please confirm the operation'
    })
  }),

  // Card sharing form validation
  cardSharing: z.object({
    method: z.enum(['email', 'sms', 'social', 'qr', 'link'], {
      errorMap: () => ({ message: 'Please select a sharing method' })
    }),
    recipients: z.array(commonSchemas.email).max(50).optional(),
    message: commonSchemas.optionalMediumText,
    includeQR: z.boolean().default(true),
    trackClicks: z.boolean().default(true)
  }),

  // Card export form validation
  cardExport: z.object({
    format: z.enum(['vcard', 'json', 'pdf', 'png', 'jpg'], {
      errorMap: () => ({ message: 'Please select a valid format' })
    }),
    includeAnalytics: z.boolean().default(false),
    includeQR: z.boolean().default(true),
    size: z.enum(['small', 'medium', 'large']).default('medium'),
    quality: z.number().int().min(1).max(100).default(90),
    backgroundColor: commonSchemas.color.default('#FFFFFF')
  }),

  // Card feedback form validation
  cardFeedback: z.object({
    cardId: commonSchemas.uuid,
    rating: z.number()
      .int('Rating must be a whole number')
      .min(1, 'Rating must be at least 1')
      .max(5, 'Rating must be at most 5'),
    comment: commonSchemas.optionalMediumText,
    category: z.enum([
      'design',
      'content',
      'usability',
      'information',
      'overall'
    ], {
      errorMap: () => ({ message: 'Please select a category' })
    }),
    wouldRecommend: z.boolean(),
    // Contact information (optional, for follow-up)
    contactName: commonSchemas.optionalName,
    contactEmail: commonSchemas.email.optional().or(z.literal(''))
  }),

  // Card analytics preferences validation
  analyticsSettings: z.object({
    trackViews: z.boolean().default(true),
    trackClicks: z.boolean().default(true),
    trackLocation: z.boolean().default(false),
    trackDevice: z.boolean().default(false),
    trackReferrer: z.boolean().default(true),
    retentionDays: z.number().int().min(30).max(365).default(90),
    publicStats: z.boolean().default(false)
  }),

  // Card collaboration form validation
  cardCollaboration: z.object({
    collaboratorEmail: commonSchemas.email,
    permissions: z.object({
      canView: z.boolean().default(true),
      canEdit: z.boolean().default(false),
      canShare: z.boolean().default(false),
      canDelete: z.boolean().default(false)
    }),
    message: commonSchemas.optionalMediumText,
    expiresAt: commonSchemas.optionalDate
  }),

  // Card template customization validation
  templateCustomization: z.object({
    templateId: commonSchemas.uuid,
    customizations: z.object({
      colors: z.lazy(() => cardsSchemas.colors),
      fonts: z.object({
        primary: z.string().max(100).optional(),
        secondary: z.string().max(100).optional(),
        headings: z.string().max(100).optional(),
        body: z.string().max(100).optional()
      }).optional(),
      layout: z.object({
        orientation: z.enum(['portrait', 'landscape']).optional(),
        padding: z.number().int().min(0).max(100).optional(),
        borderRadius: z.number().int().min(0).max(50).optional(),
        shadowIntensity: z.number().min(0).max(1).optional()
      }).optional(),
      elements: z.object({
        showLogo: z.boolean().default(true),
        showQR: z.boolean().default(true),
        showSocialIcons: z.boolean().default(true),
        showBackground: z.boolean().default(true),
        logoPosition: z.enum(['top-left', 'top-right', 'bottom-left', 'bottom-right', 'center']).default('top-left'),
        qrPosition: z.enum(['top-left', 'top-right', 'bottom-left', 'bottom-right']).default('bottom-right')
      }).optional()
    }),
    saveName: commonSchemas.optionalShortText // If provided, saves as a new template variant
  }),

  // Card duplication form validation
  cardDuplication: z.object({
    sourceCardId: commonSchemas.uuid,
    newTitle: commonSchemas.shortText,
    newSlug: commonSchemas.optionalSlug,
    duplicateAnalytics: z.boolean().default(false),
    duplicateCollaborators: z.boolean().default(false)
  }),

  // Card import form validation
  cardImport: z.object({
    source: z.enum(['file', 'url', 'vcard', 'linkedin', 'other'], {
      errorMap: () => ({ message: 'Please select an import source' })
    }),
    file: commonSchemas.fileUpload.optional(),
    url: commonSchemas.url.optional(),
    vcardData: z.string().optional(),
    templateId: commonSchemas.uuid.optional(), // Target template
    overwriteExisting: z.boolean().default(false)
  }).refine(data => {
    // At least one import method must be provided
    return data.file || data.url || data.vcardData;
  }, {
    message: 'Please provide a file, URL, or vCard data to import',
    path: ['file']
  }),

  // Card backup form validation
  cardBackup: z.object({
    cardIds: z.array(commonSchemas.uuid).optional(), // If empty, backup all cards
    includeImages: z.boolean().default(true),
    includeAnalytics: z.boolean().default(false),
    format: z.enum(['json', 'zip'], {
      errorMap: () => ({ message: 'Please select a backup format' })
    }).default('zip'),
    compression: z.boolean().default(true)
  })
};

// Type definitions for TypeScript
export type CardFormData = z.infer<typeof cardsSchemas.cardForm>;
export type SocialLinksData = z.infer<typeof cardsSchemas.socialLinks>;
export type AddressData = z.infer<typeof cardsSchemas.address>;
export type ColorsData = z.infer<typeof cardsSchemas.colors>;
export type BusinessHoursData = z.infer<typeof cardsSchemas.businessHours>;
export type CustomFieldData = z.infer<typeof cardsSchemas.customField>;
export type CardSearchData = z.infer<typeof cardsSchemas.cardSearch>;
export type BulkCardOperationData = z.infer<typeof cardsSchemas.bulkCardOperation>;
export type CardSharingData = z.infer<typeof cardsSchemas.cardSharing>;
export type CardExportData = z.infer<typeof cardsSchemas.cardExport>;
export type CardFeedbackData = z.infer<typeof cardsSchemas.cardFeedback>;
export type AnalyticsSettingsData = z.infer<typeof cardsSchemas.analyticsSettings>;
export type CardCollaborationData = z.infer<typeof cardsSchemas.cardCollaboration>;
export type TemplateCustomizationData = z.infer<typeof cardsSchemas.templateCustomization>;
export type CardDuplicationData = z.infer<typeof cardsSchemas.cardDuplication>;
export type CardImportData = z.infer<typeof cardsSchemas.cardImport>;
export type CardBackupData = z.infer<typeof cardsSchemas.cardBackup>;