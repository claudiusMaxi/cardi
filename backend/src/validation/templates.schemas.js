const { z } = require('zod');
const { commonSchemas } = require('./common.schemas');

const templatesSchemas = {
  // Template search validation
  searchTemplates: z.object({
    query: z.string().min(1).max(200).optional(),
    category: z.enum(['business', 'creative', 'minimal', 'corporate', 'modern', 'classic', 'all']).optional(),
    tags: z.array(z.string().max(50)).max(10).optional(),
    isPremium: z.boolean().optional(),
    isActive: z.boolean().optional(),
    sortBy: z.enum(['created_at', 'updated_at', 'name', 'popularity']).default('created_at'),
    sortOrder: z.enum(['asc', 'desc']).default('desc')
  }).merge(commonSchemas.pagination),

  // Template preview generation validation
  generatePreview: z.object({
    templateId: commonSchemas.uuid,
    sampleData: z.object({
      name: z.string().default('John Doe'),
      title: z.string().default('Software Engineer'),
      company: z.string().default('Tech Corp'),
      email: z.string().email().default('john@example.com'),
      phone: z.string().default('+1-555-0123'),
      website: z.string().url().default('https://johndoe.com'),
      bio: z.string().default('Passionate software engineer with 5+ years of experience in full-stack development.')
    }).optional(),
    format: z.enum(['png', 'jpg', 'svg', 'pdf']).default('png'),
    size: z.enum(['thumbnail', 'small', 'medium', 'large']).default('medium'),
    quality: z.number().int().min(1).max(100).default(90)
  }),

  // Template customization validation
  customizeTemplate: z.object({
    templateId: commonSchemas.uuid,
    customizations: z.object({
      colors: z.object({
        primary: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional(),
        secondary: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional(),
        accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional(),
        background: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional(),
        text: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional()
      }).optional(),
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
        showLogo: z.boolean().optional(),
        showQR: z.boolean().optional(),
        showSocialIcons: z.boolean().optional(),
        showBackground: z.boolean().optional(),
        logoPosition: z.enum(['top-left', 'top-right', 'bottom-left', 'bottom-right', 'center']).optional(),
        qrPosition: z.enum(['top-left', 'top-right', 'bottom-left', 'bottom-right']).optional()
      }).optional(),
      css: z.string().max(10000).optional() // Custom CSS overrides
    }),
    saveName: z.string().max(100).optional() // If provided, saves as a new template variant
  }),

  // Template rating validation
  rateTemplate: z.object({
    templateId: commonSchemas.uuid,
    rating: z.number().int().min(1).max(5),
    comment: commonSchemas.optionalMediumText,
    tags: z.array(z.string().max(50)).max(10).optional() // User-defined tags
  }),

  // Template usage statistics validation
  templateUsageStats: z.object({
    templateId: commonSchemas.uuid.optional(), // If not provided, returns stats for all templates
    dateFrom: commonSchemas.isoDate.optional(),
    dateTo: commonSchemas.isoDate.optional(),
    groupBy: z.enum(['hour', 'day', 'week', 'month']).default('day'),
    metrics: z.array(z.enum(['usage_count', 'unique_users', 'ratings', 'conversions'])).optional()
  }),

  // Template sharing validation
  shareTemplate: z.object({
    templateId: commonSchemas.uuid,
    shareType: z.enum(['public', 'organization', 'specific_users']),
    userIds: z.array(commonSchemas.uuid).optional(), // For specific_users type
    organizationId: commonSchemas.uuid.optional(), // For organization type
    permissions: z.object({
      canView: z.boolean().default(true),
      canCopy: z.boolean().default(false),
      canModify: z.boolean().default(false),
      canShare: z.boolean().default(false)
    }),
    message: commonSchemas.optionalMediumText,
    expiresAt: commonSchemas.isoDate.optional()
  }),

  // Template import validation
  importTemplate: z.object({
    source: z.enum(['file', 'url', 'gallery', 'figma', 'sketch']),
    data: z.union([
      // File import
      z.object({
        type: z.literal('file'),
        filename: z.string().max(255),
        content: z.string().min(1),
        format: z.enum(['html', 'json', 'zip'])
      }),
      // URL import
      z.object({
        type: z.literal('url'),
        url: commonSchemas.url,
        extractImages: z.boolean().default(true)
      }),
      // Gallery import
      z.object({
        type: z.literal('gallery'),
        templateId: z.string().min(1).max(100),
        source: z.enum(['canva', 'adobe', 'figma', 'dribbble'])
      }),
      // Design tool import
      z.object({
        type: z.literal('design_tool'),
        fileUrl: commonSchemas.url,
        tool: z.enum(['figma', 'sketch', 'xd', 'psd']),
        extractAssets: z.boolean().default(true)
      })
    ]),
    metadata: z.object({
      name: commonSchemas.shortText,
      description: commonSchemas.optionalMediumText,
      category: z.enum(['business', 'creative', 'minimal', 'corporate', 'modern', 'classic']).default('business'),
      tags: z.array(z.string().max(50)).max(20).optional(),
      author: z.string().max(100).optional(),
      license: z.enum(['free', 'premium', 'cc0', 'cc_by', 'custom']).default('free')
    })
  }),

  // Template export validation
  exportTemplate: z.object({
    templateId: commonSchemas.uuid,
    format: z.enum(['html', 'json', 'zip', 'figma', 'sketch']),
    options: z.object({
      includeAssets: z.boolean().default(true),
      includePreview: z.boolean().default(true),
      includeSampleData: z.boolean().default(true),
      compressImages: z.boolean().default(true),
      optimizeCode: z.boolean().default(false)
    }).optional()
  }),

  // Template validation (for template creators/admins)
  validateTemplate: z.object({
    templateId: commonSchemas.uuid,
    htmlStructure: z.string().min(1),
    cssStyles: z.string().min(1),
    checks: z.array(z.enum([
      'html_validity',
      'css_validity',
      'responsive_design',
      'accessibility',
      'performance',
      'security',
      'cross_browser',
      'print_friendly'
    ])).optional(),
    testData: z.object({
      name: z.string(),
      title: z.string(),
      company: z.string(),
      email: z.string().email(),
      phone: z.string(),
      website: z.string().url().optional(),
      socialLinks: z.record(z.string()).optional()
    }).optional()
  }),

  // Template version management validation
  createTemplateVersion: z.object({
    templateId: commonSchemas.uuid,
    versionName: z.string().min(1).max(100),
    changes: z.string().min(1).max(1000),
    htmlStructure: z.string().min(1),
    cssStyles: z.string().min(1),
    isMinorUpdate: z.boolean().default(true),
    backwardCompatible: z.boolean().default(true)
  }),

  // Template comparison validation
  compareTemplates: z.object({
    templateIds: z.array(commonSchemas.uuid).min(2).max(10),
    comparisonType: z.enum(['features', 'performance', 'popularity', 'visual']).default('features'),
    sampleData: z.object({
      name: z.string().default('John Doe'),
      title: z.string().default('Software Engineer'),
      company: z.string().default('Tech Corp'),
      email: z.string().email().default('john@example.com'),
      phone: z.string().default('+1-555-0123')
    }).optional()
  }),

  // Template collection validation
  createCollection: z.object({
    name: commonSchemas.shortText,
    description: commonSchemas.optionalMediumText,
    templateIds: z.array(commonSchemas.uuid).min(1).max(100),
    isPublic: z.boolean().default(false),
    tags: z.array(z.string().max(50)).max(20).optional(),
    category: z.enum(['business', 'creative', 'minimal', 'corporate', 'modern', 'classic', 'mixed']).optional()
  }),

  // Template feedback validation
  submitFeedback: z.object({
    templateId: commonSchemas.uuid,
    feedbackType: z.enum(['bug_report', 'feature_request', 'improvement_suggestion', 'general']),
    subject: commonSchemas.shortText,
    description: commonSchemas.mediumText,
    reproductionSteps: z.array(z.string().max(200)).max(10).optional(),
    expectedBehavior: commonSchemas.optionalMediumText,
    actualBehavior: commonSchemas.optionalMediumText,
    browserInfo: z.object({
      name: z.string().max(100),
      version: z.string().max(50),
      os: z.string().max(100)
    }).optional(),
    screenshots: z.array(z.object({
      url: commonSchemas.url,
      description: commonSchemas.optionalShortText
    })).max(5).optional()
  }),

  // Template performance analysis validation
  analyzePerformance: z.object({
    templateId: commonSchemas.uuid,
    metrics: z.array(z.enum([
      'load_time',
      'render_time',
      'file_size',
      'image_optimization',
      'css_efficiency',
      'html_validation',
      'accessibility_score',
      'mobile_friendliness',
      'seo_score'
    ])).optional(),
    devices: z.array(z.enum(['desktop', 'tablet', 'mobile'])).optional(),
    browsers: z.array(z.enum(['chrome', 'firefox', 'safari', 'edge'])).optional()
  })
};

module.exports = { templatesSchemas };