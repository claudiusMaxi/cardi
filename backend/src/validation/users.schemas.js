const { z } = require('zod');
const { commonSchemas } = require('./common.schemas');

const usersSchemas = {
  // User profile update validation
  updateProfile: z.object({
    firstName: commonSchemas.name.optional(),
    lastName: commonSchemas.name.optional(),
    email: commonSchemas.email.optional(),
    phone: commonSchemas.optionalPhone,
    languagePreference: commonSchemas.languageCode.optional(),
    timezone: z.string().max(100).optional(),
    bio: commonSchemas.optionalMediumText,
    jobTitle: commonSchemas.optionalShortText,
    company: commonSchemas.optionalShortText,
    location: commonSchemas.optionalShortText,
    website: commonSchemas.optionalUrl,
    avatar: z.object({
      url: commonSchemas.url,
      alt: z.string().max(200).optional()
    }).optional(),
    preferences: z.object({
      emailNotifications: z.boolean().optional(),
      marketingEmails: z.boolean().optional(),
      securityAlerts: z.boolean().optional(),
      weeklyDigest: z.boolean().optional(),
      theme: z.enum(['light', 'dark', 'auto']).optional(),
      dateFormat: z.enum(['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']).optional(),
      timeFormat: z.enum(['12h', '24h']).optional()
    }).optional()
  }),

  // User settings update validation
  updateSettings: z.object({
    theme: z.enum(['light', 'dark', 'auto']).optional(),
    language: commonSchemas.languageCode.optional(),
    timezone: z.string().max(100).optional(),
    dateFormat: z.enum(['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']).optional(),
    timeFormat: z.enum(['12h', '24h']).optional(),
    privacy: z.object({
      profileVisibility: z.enum(['public', 'private', 'contacts_only']).optional(),
      showOnlineStatus: z.boolean().optional(),
      allowDirectMessages: z.boolean().optional(),
      showInDirectory: z.boolean().optional()
    }).optional(),
    notifications: z.object({
      email: z.boolean().optional(),
      push: z.boolean().optional(),
      sms: z.boolean().optional(),
      marketing: z.boolean().optional(),
      security: z.boolean().optional(),
      cardViews: z.boolean().optional(),
      comments: z.boolean().optional(),
      mentions: z.boolean().optional()
    }).optional(),
    accessibility: z.object({
      highContrast: z.boolean().optional(),
      largeText: z.boolean().optional(),
      reduceMotion: z.boolean().optional(),
      screenReader: z.boolean().optional()
    }).optional()
  }),

  // User search validation
  searchUsers: z.object({
    query: z.string().min(1).max(200).optional(),
    role: commonSchemas.userRole.optional(),
    organizationId: commonSchemas.uuid.optional(),
    isActive: z.boolean().optional(),
    emailVerified: z.boolean().optional(),
    gdprConsent: z.boolean().optional(),
    dateFrom: commonSchemas.isoDate.optional(),
    dateTo: commonSchemas.isoDate.optional(),
    lastLoginFrom: commonSchemas.isoDate.optional(),
    lastLoginTo: commonSchemas.isoDate.optional(),
    sortBy: z.enum(['created_at', 'updated_at', 'last_login', 'email', 'first_name', 'last_name']).default('created_at'),
    sortOrder: z.enum(['asc', 'desc']).default('desc')
  }).merge(commonSchemas.pagination),

  // User activity query validation
  userActivity: z.object({
    userId: commonSchemas.uuid.optional(), // If not provided, returns current user's activity
    dateFrom: commonSchemas.isoDate.optional(),
    dateTo: commonSchemas.isoDate.optional(),
    activityType: z.array(z.enum(['login', 'logout', 'create_card', 'update_card', 'delete_card', 'view_analytics', 'export_data'])).optional(),
    limit: z.number().int().min(1).max(1000).default(100)
  }),

  // User invitation validation
  inviteUser: z.object({
    email: commonSchemas.email,
    role: commonSchemas.userRole.default('user'),
    organizationId: commonSchemas.uuid.optional(),
    firstName: commonSchemas.name.optional(),
    lastName: commonSchemas.name.optional(),
    message: commonSchemas.optionalMediumText,
    expiresAt: commonSchemas.isoDate.optional()
  }),

  // Bulk user invitation validation
  bulkInviteUsers: z.object({
    invitations: z.array(z.object({
      email: commonSchemas.email,
      role: commonSchemas.userRole.default('user'),
      firstName: commonSchemas.name.optional(),
      lastName: commonSchemas.name.optional()
    })).min(1).max(100),
    organizationId: commonSchemas.uuid.optional(),
    defaultMessage: commonSchemas.optionalMediumText,
    expiresAt: commonSchemas.isoDate.optional()
  }),

  // User role update validation
  updateUserRole: z.object({
    userId: commonSchemas.uuid,
    role: commonSchemas.userRole,
    reason: commonSchemas.optionalMediumText
  }),

  // User status update validation
  updateUserStatus: z.object({
    userId: commonSchemas.uuid,
    isActive: z.boolean(),
    reason: commonSchemas.optionalMediumText,
    notifyUser: z.boolean().default(false)
  }),

  // User organization transfer validation
  transferUserOrganization: z.object({
    userId: commonSchemas.uuid,
    newOrganizationId: commonSchemas.uuid,
    transferCards: z.boolean().default(false),
    reason: commonSchemas.optionalMediumText
  }),

  // GDPR data export request validation
  requestDataExport: z.object({
    userId: commonSchemas.uuid.optional(), // If not provided, exports current user's data
    includeCards: z.boolean().default(true),
    includeAnalytics: z.boolean().default(true),
    includeAuditLogs: z.boolean().default(true),
    format: z.enum(['json', 'csv', 'xml']).default('json'),
    emailWhenReady: z.boolean().default(true)
  }),

  // GDPR data deletion request validation
  requestDataDeletion: z.object({
    userId: commonSchemas.uuid.optional(), // If not provided, deletes current user's data
    deletionType: z.enum(['soft', 'hard']).default('soft'),
    keepAuditLogs: z.boolean().default(true),
    reason: commonSchemas.optionalMediumText,
    confirmationPassword: z.string().min(1, 'Password is required for data deletion')
  }),

  // User session management validation
  getUserSessions: z.object({
    userId: commonSchemas.uuid.optional(), // If not provided, returns current user's sessions
    includeExpired: z.boolean().default(false),
    sortBy: z.enum(['created_at', 'last_used', 'expires_at']).default('last_used'),
    sortOrder: z.enum(['asc', 'desc']).default('desc')
  }),

  // Terminate user session validation
  terminateUserSession: z.object({
    userId: commonSchemas.uuid.optional(),
    sessionId: commonSchemas.uuid,
    reason: commonSchemas.optionalShortText
  }),

  // User contact import validation
  importContacts: z.object({
    contacts: z.array(z.object({
      email: commonSchemas.email,
      firstName: commonSchemas.name.optional(),
      lastName: commonSchemas.name.optional(),
      phone: commonSchemas.optionalPhone,
      company: commonSchemas.optionalShortText,
      notes: commonSchemas.optionalMediumText
    })).min(1).max(1000),
    source: z.enum(['csv', 'google', 'outlook', 'apple', 'manual']),
    sendInvitations: z.boolean().default(false),
    defaultRole: commonSchemas.userRole.default('user')
  }),

  // User verification status update validation
  updateVerificationStatus: z.object({
    userId: commonSchemas.uuid,
    emailVerified: z.boolean(),
    phoneVerified: z.boolean().optional(),
    identityVerified: z.boolean().optional(),
    reason: commonSchemas.optionalMediumText
  }),

  // User preferences validation
  updateUserPreferences: z.object({
    userId: commonSchemas.uuid.optional(),
    preferences: z.object({
      communicationChannels: z.array(z.enum(['email', 'sms', 'push', 'in_app'])).optional(),
      marketingConsent: z.boolean().optional(),
      dataProcessingConsent: z.boolean().optional(),
      analyticsConsent: z.boolean().optional(),
      thirdPartyIntegrations: z.boolean().optional(),
      publicProfile: z.boolean().optional(),
      showInSearch: z.boolean().optional(),
      allowDirectContact: z.boolean().optional()
    })
  }),

  // User feedback validation
  submitUserFeedback: z.object({
    category: z.enum(['bug_report', 'feature_request', 'general_feedback', 'complaint', 'compliment']),
    subject: commonSchemas.shortText,
    message: commonSchemas.mediumText,
    priority: z.enum(['low', 'medium', 'high']).default('medium'),
    attachments: z.array(z.object({
      filename: z.string().max(255),
      url: commonSchemas.url,
      size: z.number().max(10 * 1024 * 1024) // 10MB limit
    })).max(5).optional(),
    userAgent: z.string().max(1000).optional(),
    browserInfo: z.object({
      name: z.string().max(100),
      version: z.string().max(50),
      os: z.string().max(100)
    }).optional()
  })
};

module.exports = { usersSchemas };