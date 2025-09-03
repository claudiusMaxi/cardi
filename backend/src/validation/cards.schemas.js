const { z } = require('zod');
const { commonSchemas } = require('./common.schemas');

const cardsSchemas = {
  // Social media links validation
  socialLinks: z.object({
    twitter: commonSchemas.optionalSocialHandle,
    linkedin: commonSchemas.optionalUrl,
    github: commonSchemas.optionalSocialHandle,
    instagram: commonSchemas.optionalSocialHandle,
    facebook: commonSchemas.optionalUrl,
    youtube: commonSchemas.optionalUrl,
    tiktok: commonSchemas.optionalSocialHandle,
    snapchat: commonSchemas.optionalSocialHandle,
    whatsapp: commonSchemas.optionalPhone,
    telegram: commonSchemas.optionalSocialHandle,
    discord: commonSchemas.optionalSocialHandle,
    pinterest: commonSchemas.optionalSocialHandle,
    behance: commonSchemas.optionalUrl,
    dribbble: commonSchemas.optionalUrl,
    website: commonSchemas.optionalUrl,
    portfolio: commonSchemas.optionalUrl,
    blog: commonSchemas.optionalUrl,
    medium: commonSchemas.optionalUrl
  }).optional().default({}),

  // Business card data validation
  cardData: z.object({
    // Personal information
    name: commonSchemas.shortText,
    title: commonSchemas.optionalShortText,
    company: commonSchemas.optionalShortText,
    department: commonSchemas.optionalShortText,
    
    // Contact information
    email: commonSchemas.email.optional(),
    phone: commonSchemas.optionalPhone,
    website: commonSchemas.optionalUrl,
    
    // Address information
    address: z.object({
      street: commonSchemas.optionalShortText,
      city: commonSchemas.optionalShortText,
      state: commonSchemas.optionalShortText,
      country: commonSchemas.optionalShortText,
      postalCode: z.string().max(20).optional(),
      coordinates: commonSchemas.coordinates.optional()
    }).optional(),
    
    // Additional information
    bio: commonSchemas.optionalMediumText,
    tagline: commonSchemas.optionalShortText,
    skills: z.array(z.string().max(50)).max(20).optional(),
    languages: z.array(commonSchemas.languageCode).max(10).optional(),
    
    // Customization
    colors: z.object({
      primary: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional(),
      secondary: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional(),
      background: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional(),
      text: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional()
    }).optional(),
    
    // Profile image
    profileImage: z.object({
      url: commonSchemas.url.optional(),
      alt: z.string().max(200).optional()
    }).optional(),
    
    // Logo/Company image
    logo: z.object({
      url: commonSchemas.url.optional(),
      alt: z.string().max(200).optional()
    }).optional(),
    
    // Operating hours
    hours: z.array(z.object({
      day: z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
      open: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
      close: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
      closed: z.boolean().optional()
    })).max(7).optional(),
    
    // Custom fields
    customFields: z.array(z.object({
      label: z.string().min(1).max(100),
      value: z.string().min(1).max(500),
      type: z.enum(['text', 'url', 'email', 'phone']).default('text'),
      icon: z.string().max(50).optional()
    })).max(10).optional()
  }),

  // Create business card validation
  createCard: z.object({
    title: commonSchemas.shortText,
    templateId: commonSchemas.uuid,
    slug: commonSchemas.optionalSlug,
    data: z.lazy(() => cardsSchemas.cardData),
    socialLinks: z.lazy(() => cardsSchemas.socialLinks),
    isPublic: z.boolean().default(true),
    isActive: z.boolean().default(true),
    analyticsEnabled: z.boolean().default(false),
    seoSettings: z.object({
      title: commonSchemas.optionalShortText,
      description: commonSchemas.optionalMediumText,
      keywords: z.array(z.string().max(50)).max(20).optional()
    }).optional()
  }),

  // Update business card validation
  updateCard: z.object({
    title: commonSchemas.shortText.optional(),
    templateId: commonSchemas.uuid.optional(),
    slug: commonSchemas.optionalSlug,
    data: z.lazy(() => cardsSchemas.cardData).optional(),
    socialLinks: z.lazy(() => cardsSchemas.socialLinks),
    isPublic: z.boolean().optional(),
    isActive: z.boolean().optional(),
    analyticsEnabled: z.boolean().optional(),
    seoSettings: z.object({
      title: commonSchemas.optionalShortText,
      description: commonSchemas.optionalMediumText,
      keywords: z.array(z.string().max(50)).max(20).optional()
    }).optional()
  }),

  // Bulk create cards validation
  bulkCreateCards: z.object({
    cards: z.array(z.lazy(() => cardsSchemas.createCard)).min(1).max(100),
    templateId: commonSchemas.uuid.optional(), // Default template for all cards
    defaultSettings: z.object({
      isPublic: z.boolean().optional(),
      isActive: z.boolean().optional(),
      analyticsEnabled: z.boolean().optional()
    }).optional()
  }),

  // Card search validation
  searchCards: z.object({
    query: z.string().min(1).max(200).optional(),
    templateId: commonSchemas.uuid.optional(),
    isPublic: z.boolean().optional(),
    isActive: z.boolean().optional(),
    tags: z.array(z.string().max(50)).max(10).optional(),
    dateFrom: commonSchemas.isoDate.optional(),
    dateTo: commonSchemas.isoDate.optional(),
    sortBy: z.enum(['created_at', 'updated_at', 'title', 'view_count']).default('created_at'),
    sortOrder: z.enum(['asc', 'desc']).default('desc')
  }).merge(commonSchemas.pagination),

  // Card analytics query validation
  analyticsQuery: z.object({
    cardId: commonSchemas.uuid,
    dateFrom: commonSchemas.isoDate.optional(),
    dateTo: commonSchemas.isoDate.optional(),
    groupBy: z.enum(['hour', 'day', 'week', 'month']).default('day'),
    metrics: z.array(z.enum(['views', 'unique_visitors', 'referrers', 'countries', 'devices'])).optional()
  }),

  // Card sharing validation
  shareCard: z.object({
    cardId: commonSchemas.uuid,
    method: z.enum(['email', 'sms', 'social', 'qr', 'link']),
    recipients: z.array(commonSchemas.email).max(50).optional(),
    message: commonSchemas.optionalMediumText,
    scheduledFor: commonSchemas.isoDate.optional()
  }),

  // Card duplication validation
  duplicateCard: z.object({
    cardId: commonSchemas.uuid,
    newTitle: commonSchemas.shortText.optional(),
    newSlug: commonSchemas.optionalSlug
  }),

  // Card export validation
  exportCard: z.object({
    cardId: commonSchemas.uuid,
    format: z.enum(['vcard', 'json', 'pdf', 'png', 'jpg']),
    includeAnalytics: z.boolean().default(false),
    customization: z.object({
      size: z.enum(['small', 'medium', 'large']).optional(),
      quality: z.number().min(1).max(100).optional(),
      background: z.boolean().optional()
    }).optional()
  }),

  // Card template preview validation
  previewCard: z.object({
    templateId: commonSchemas.uuid,
    data: z.lazy(() => cardsSchemas.cardData),
    socialLinks: z.lazy(() => cardsSchemas.socialLinks)
  }),

  // Card feedback validation
  cardFeedback: z.object({
    cardId: commonSchemas.uuid,
    rating: z.number().int().min(1).max(5).optional(),
    comment: commonSchemas.optionalMediumText,
    contactInfo: z.object({
      name: commonSchemas.optionalShortText,
      email: commonSchemas.email.optional()
    }).optional()
  }),

  // Card view tracking validation (for public access)
  trackCardView: z.object({
    referrer: commonSchemas.optionalUrl,
    userAgent: z.string().max(1000).optional(),
    country: commonSchemas.countryCode.optional(),
    city: commonSchemas.optionalShortText
  })
};

module.exports = { cardsSchemas };