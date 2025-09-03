const { z } = require('zod');
const { commonSchemas } = require('./common.schemas');

const adminSchemas = {
  // Admin user creation validation
  createUser: z.object({
    email: commonSchemas.email,
    password: commonSchemas.password,
    firstName: commonSchemas.name,
    lastName: commonSchemas.name,
    role: commonSchemas.userRole,
    organizationId: commonSchemas.uuid.optional(),
    isActive: z.boolean().default(true),
    emailVerified: z.boolean().default(false),
    sendWelcomeEmail: z.boolean().default(true),
    temporaryPassword: z.boolean().default(false),
    permissions: z.array(z.string()).optional()
  }),

  // Admin user update validation
  updateUser: z.object({
    userId: commonSchemas.uuid,
    firstName: commonSchemas.name.optional(),
    lastName: commonSchemas.name.optional(),
    email: commonSchemas.email.optional(),
    role: commonSchemas.userRole.optional(),
    organizationId: commonSchemas.uuid.optional(),
    isActive: z.boolean().optional(),
    emailVerified: z.boolean().optional(),
    permissions: z.array(z.string()).optional(),
    notes: commonSchemas.optionalLongText,
    reason: commonSchemas.optionalMediumText
  }),

  // Admin user deletion validation
  deleteUser: z.object({
    userId: commonSchemas.uuid,
    deletionType: z.enum(['soft', 'hard']).default('soft'),
    reason: commonSchemas.mediumText,
    transferDataTo: commonSchemas.uuid.optional(),
    notifyUser: z.boolean().default(true),
    keepAuditLogs: z.boolean().default(true)
  }),

  // Organization management validation
  createOrganization: z.object({
    name: commonSchemas.shortText,
    description: commonSchemas.optionalMediumText,
    website: commonSchemas.optionalUrl,
    contactEmail: commonSchemas.email,
    settings: z.object({
      maxUsers: z.number().int().min(1).max(10000).optional(),
      maxCards: z.number().int().min(1).max(100000).optional(),
      allowPublicCards: z.boolean().default(true),
      requireEmailVerification: z.boolean().default(true),
      enableAuditLogs: z.boolean().default(true),
      dataRetentionDays: z.number().int().min(30).max(2555).default(2555),
      customDomain: z.string().max(255).optional()
    }).optional(),
    adminUserId: commonSchemas.uuid
  }),

  // Organization update validation
  updateOrganization: z.object({
    organizationId: commonSchemas.uuid,
    name: commonSchemas.shortText.optional(),
    description: commonSchemas.optionalMediumText,
    website: commonSchemas.optionalUrl,
    contactEmail: commonSchemas.email.optional(),
    settings: z.object({
      maxUsers: z.number().int().min(1).max(10000).optional(),
      maxCards: z.number().int().min(1).max(100000).optional(),
      allowPublicCards: z.boolean().optional(),
      requireEmailVerification: z.boolean().optional(),
      enableAuditLogs: z.boolean().optional(),
      dataRetentionDays: z.number().int().min(30).max(2555).optional(),
      customDomain: z.string().max(255).optional()
    }).optional(),
    isActive: z.boolean().optional()
  }),

  // Template management validation
  createTemplate: z.object({
    name: commonSchemas.shortText,
    description: commonSchemas.optionalMediumText,
    htmlStructure: z.string().min(1, 'HTML structure is required'),
    cssStyles: z.string().min(1, 'CSS styles are required'),
    previewImage: commonSchemas.optionalUrl,
    category: z.enum(['business', 'creative', 'minimal', 'corporate', 'modern', 'classic']).default('business'),
    tags: z.array(z.string().max(50)).max(20).optional(),
    isPremium: z.boolean().default(false),
    isActive: z.boolean().default(true),
    variables: z.array(z.object({
      name: z.string().max(50),
      type: z.enum(['text', 'color', 'image', 'url', 'boolean']),
      label: z.string().max(100),
      defaultValue: z.string().max(500).optional(),
      required: z.boolean().default(false)
    })).optional()
  }),

  // Template update validation
  updateTemplate: z.object({
    templateId: commonSchemas.uuid,
    name: commonSchemas.shortText.optional(),
    description: commonSchemas.optionalMediumText,
    htmlStructure: z.string().min(1).optional(),
    cssStyles: z.string().min(1).optional(),
    previewImage: commonSchemas.optionalUrl,
    category: z.enum(['business', 'creative', 'minimal', 'corporate', 'modern', 'classic']).optional(),
    tags: z.array(z.string().max(50)).max(20).optional(),
    isPremium: z.boolean().optional(),
    isActive: z.boolean().optional(),
    variables: z.array(z.object({
      name: z.string().max(50),
      type: z.enum(['text', 'color', 'image', 'url', 'boolean']),
      label: z.string().max(100),
      defaultValue: z.string().max(500).optional(),
      required: z.boolean().default(false)
    })).optional()
  }),

  // System analytics query validation
  systemAnalytics: z.object({
    metric: z.enum(['users', 'cards', 'views', 'organizations', 'templates', 'storage', 'performance']),
    dateFrom: commonSchemas.isoDate.optional(),
    dateTo: commonSchemas.isoDate.optional(),
    groupBy: z.enum(['hour', 'day', 'week', 'month']).default('day'),
    organizationId: commonSchemas.uuid.optional(),
    filters: z.object({
      userRole: commonSchemas.userRole.optional(),
      cardType: z.string().optional(),
      templateId: commonSchemas.uuid.optional(),
      country: commonSchemas.countryCode.optional()
    }).optional()
  }),

  // Audit log query validation
  auditLogs: z.object({
    userId: commonSchemas.uuid.optional(),
    action: commonSchemas.auditAction.optional(),
    resourceType: z.string().max(50).optional(),
    resourceId: z.string().max(255).optional(),
    dateFrom: commonSchemas.isoDate.optional(),
    dateTo: commonSchemas.isoDate.optional(),
    ipAddress: commonSchemas.ipAddress.optional(),
    organizationId: commonSchemas.uuid.optional(),
    sortBy: z.enum(['created_at', 'action', 'user_id']).default('created_at'),
    sortOrder: z.enum(['asc', 'desc']).default('desc')
  }).merge(commonSchemas.pagination),

  // System settings update validation
  updateSystemSettings: z.object({
    maintenance: z.object({
      enabled: z.boolean().optional(),
      message: commonSchemas.optionalMediumText,
      startTime: commonSchemas.isoDate.optional(),
      endTime: commonSchemas.isoDate.optional()
    }).optional(),
    registration: z.object({
      enabled: z.boolean().optional(),
      requireInvite: z.boolean().optional(),
      allowedDomains: z.array(z.string().max(255)).optional(),
      autoVerifyEmails: z.boolean().optional()
    }).optional(),
    security: z.object({
      enforcePasswordPolicy: z.boolean().optional(),
      requireTwoFactor: z.boolean().optional(),
      sessionTimeoutMinutes: z.number().int().min(5).max(1440).optional(),
      maxLoginAttempts: z.number().int().min(3).max(20).optional(),
      lockoutDurationMinutes: z.number().int().min(5).max(1440).optional()
    }).optional(),
    features: z.object({
      enablePublicCards: z.boolean().optional(),
      enableAnalytics: z.boolean().optional(),
      enableTemplateSharing: z.boolean().optional(),
      maxCardsPerUser: z.number().int().min(1).max(1000).optional(),
      maxFileUploadSize: z.number().int().min(1).max(100).optional() // MB
    }).optional(),
    integrations: z.object({
      emailProvider: z.enum(['smtp', 'sendgrid', 'mailgun', 'ses']).optional(),
      storageProvider: z.enum(['local', 's3', 'gcs', 'azure']).optional(),
      analyticsProvider: z.enum(['none', 'google', 'mixpanel', 'segment']).optional()
    }).optional()
  }),

  // Bulk operations validation
  bulkUserOperation: z.object({
    operation: z.enum(['activate', 'deactivate', 'delete', 'change_role', 'move_organization']),
    userIds: z.array(commonSchemas.uuid).min(1).max(1000),
    parameters: z.object({
      role: commonSchemas.userRole.optional(),
      organizationId: commonSchemas.uuid.optional(),
      reason: commonSchemas.optionalMediumText,
      notifyUsers: z.boolean().default(false)
    }).optional()
  }),

  // Data export validation
  exportData: z.object({
    dataType: z.enum(['users', 'cards', 'organizations', 'templates', 'analytics', 'audit_logs']),
    format: z.enum(['csv', 'json', 'xlsx']).default('csv'),
    dateFrom: commonSchemas.isoDate.optional(),
    dateTo: commonSchemas.isoDate.optional(),
    filters: z.object({
      organizationId: commonSchemas.uuid.optional(),
      userRole: commonSchemas.userRole.optional(),
      isActive: z.boolean().optional()
    }).optional(),
    includeDeleted: z.boolean().default(false),
    emailWhenReady: z.boolean().default(true)
  }),

  // System backup validation
  createBackup: z.object({
    type: z.enum(['full', 'incremental', 'database_only', 'files_only']).default('full'),
    description: commonSchemas.optionalMediumText,
    includeUploads: z.boolean().default(true),
    compression: z.boolean().default(true),
    encryption: z.boolean().default(true),
    scheduledFor: commonSchemas.isoDate.optional()
  }),

  // System restore validation
  restoreBackup: z.object({
    backupId: commonSchemas.uuid,
    confirmRestore: z.literal(true, {
      errorMap: () => ({ message: 'You must confirm the restore operation' })
    }),
    restoreType: z.enum(['full', 'database_only', 'files_only']).default('full'),
    reason: commonSchemas.mediumText
  }),

  // Feature flag management validation
  updateFeatureFlag: z.object({
    flagName: z.string().min(1).max(100).regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/, 'Invalid flag name format'),
    enabled: z.boolean(),
    description: commonSchemas.optionalMediumText,
    conditions: z.object({
      userRoles: z.array(commonSchemas.userRole).optional(),
      organizationIds: z.array(commonSchemas.uuid).optional(),
      userPercentage: z.number().min(0).max(100).optional(),
      startDate: commonSchemas.isoDate.optional(),
      endDate: commonSchemas.isoDate.optional()
    }).optional()
  }),

  // Content moderation validation
  moderateContent: z.object({
    contentType: z.enum(['card', 'user_profile', 'template', 'comment']),
    contentId: commonSchemas.uuid,
    action: z.enum(['approve', 'reject', 'flag', 'hide', 'delete']),
    reason: commonSchemas.mediumText,
    moderatorNotes: commonSchemas.optionalMediumText,
    notifyUser: z.boolean().default(true),
    temporary: z.boolean().default(false),
    expiresAt: commonSchemas.isoDate.optional()
  })
};

module.exports = { adminSchemas };