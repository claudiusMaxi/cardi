const { z } = require('zod');
const { commonSchemas } = require('./common.schemas');

const authSchemas = {
  // User registration validation
  register: z.object({
    email: commonSchemas.email,
    password: commonSchemas.password,
    firstName: commonSchemas.name,
    lastName: commonSchemas.name,
    gdprConsent: commonSchemas.gdprConsent,
    organizationId: commonSchemas.uuid.optional(),
    role: commonSchemas.userRole.optional().default('user'),
    languagePreference: commonSchemas.languageCode.optional().default('en')
  }),

  // User login validation
  login: z.object({
    email: commonSchemas.email,
    password: z.string().min(1, 'Password is required'),
    rememberMe: commonSchemas.optionalBooleanString
  }),

  // Refresh token validation
  refreshToken: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required')
  }),

  // Password reset request validation
  passwordResetRequest: z.object({
    email: commonSchemas.email
  }),

  // Password reset validation
  passwordReset: z.object({
    token: z.string().min(1, 'Reset token is required'),
    newPassword: commonSchemas.password,
    confirmPassword: z.string().min(1, 'Password confirmation is required')
  }).refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  }),

  // Change password validation
  changePassword: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: commonSchemas.password,
    confirmPassword: z.string().min(1, 'Password confirmation is required')
  }).refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match',
    path: ['confirmPassword']
  }).refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword']
  }),

  // Email verification validation
  verifyEmail: z.object({
    token: z.string().min(1, 'Verification token is required')
  }),

  // Resend verification email validation
  resendVerification: z.object({
    email: commonSchemas.email
  }),

  // Two-factor authentication setup validation
  setupTwoFactor: z.object({
    secret: z.string().min(1, 'Secret is required'),
    token: z.string().length(6, 'Token must be 6 digits').regex(/^\d+$/, 'Token must contain only numbers')
  }),

  // Two-factor authentication verification validation
  verifyTwoFactor: z.object({
    token: z.string().length(6, 'Token must be 6 digits').regex(/^\d+$/, 'Token must contain only numbers')
  }),

  // Login with two-factor authentication validation
  loginWithTwoFactor: z.object({
    email: commonSchemas.email,
    password: z.string().min(1, 'Password is required'),
    twoFactorToken: z.string().length(6, 'Token must be 6 digits').regex(/^\d+$/, 'Token must contain only numbers'),
    rememberMe: commonSchemas.optionalBooleanString
  }),

  // Update user profile validation
  updateProfile: z.object({
    firstName: commonSchemas.name.optional(),
    lastName: commonSchemas.name.optional(),
    email: commonSchemas.email.optional(),
    languagePreference: commonSchemas.languageCode.optional(),
    timezone: z.string().optional(),
    notifications: z.object({
      email: z.boolean().optional(),
      marketing: z.boolean().optional(),
      security: z.boolean().optional()
    }).optional()
  }),

  // GDPR consent update validation
  updateGdprConsent: z.object({
    consent: z.boolean(),
    consentTypes: z.array(z.enum(['analytics', 'marketing', 'functional'])).optional()
  }),

  // Account deletion validation
  deleteAccount: z.object({
    password: z.string().min(1, 'Password is required for account deletion'),
    confirmDeletion: z.literal(true, {
      errorMap: () => ({ message: 'You must confirm account deletion' })
    }),
    reason: z.string().max(500).optional()
  }),

  // Session management validation
  terminateSession: z.object({
    sessionId: commonSchemas.uuid.optional() // If not provided, terminates current session
  }),

  // Terminate all sessions validation
  terminateAllSessions: z.object({
    exceptCurrent: z.boolean().optional().default(false)
  })
};

module.exports = { authSchemas };