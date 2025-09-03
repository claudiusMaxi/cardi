import { z } from 'zod';
import { commonSchemas } from './common.schemas';

// Authentication form schemas
export const authSchemas = {
  // Login form validation
  login: z.object({
    email: commonSchemas.email,
    password: z.string().min(1, 'Password is required'),
    rememberMe: z.boolean().optional().default(false)
  }),

  // Registration form validation
  register: z.object({
    firstName: commonSchemas.name,
    lastName: commonSchemas.name,
    email: commonSchemas.email,
    password: commonSchemas.password,
    confirmPassword: commonSchemas.confirmPassword,
    gdprConsent: z.literal(true, {
      errorMap: () => ({ message: 'You must agree to the privacy policy and terms of service' })
    }),
    marketingConsent: z.boolean().optional().default(false),
    languagePreference: commonSchemas.languageCode.default('en')
  }).refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  }),

  // Forgot password form validation
  forgotPassword: z.object({
    email: commonSchemas.email
  }),

  // Reset password form validation
  resetPassword: z.object({
    token: z.string().min(1, 'Reset token is required'),
    password: commonSchemas.password,
    confirmPassword: commonSchemas.confirmPassword
  }).refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  }),

  // Change password form validation
  changePassword: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: commonSchemas.password,
    confirmNewPassword: commonSchemas.confirmPassword
  }).refine(data => data.newPassword === data.confirmNewPassword, {
    message: 'New passwords do not match',
    path: ['confirmNewPassword']
  }).refine(data => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword']
  }),

  // Email verification form validation
  verifyEmail: z.object({
    token: z.string().min(1, 'Verification token is required')
  }),

  // Resend verification email form validation
  resendVerification: z.object({
    email: commonSchemas.email
  }),

  // Two-factor authentication setup form validation
  setupTwoFactor: z.object({
    secret: z.string().min(1, 'Secret is required'),
    token: z.string()
      .length(6, 'Token must be exactly 6 digits')
      .regex(/^\d+$/, 'Token must contain only numbers')
  }),

  // Two-factor authentication verification form validation
  verifyTwoFactor: z.object({
    token: z.string()
      .length(6, 'Token must be exactly 6 digits')
      .regex(/^\d+$/, 'Token must contain only numbers')
  }),

  // Login with two-factor authentication form validation
  loginWithTwoFactor: z.object({
    email: commonSchemas.email,
    password: z.string().min(1, 'Password is required'),
    twoFactorToken: z.string()
      .length(6, 'Token must be exactly 6 digits')
      .regex(/^\d+$/, 'Token must contain only numbers'),
    rememberMe: z.boolean().optional().default(false)
  }),

  // Update profile form validation
  updateProfile: z.object({
    firstName: commonSchemas.name,
    lastName: commonSchemas.name,
    email: commonSchemas.email,
    phone: commonSchemas.optionalPhone,
    jobTitle: commonSchemas.optionalShortText,
    company: commonSchemas.optionalShortText,
    bio: commonSchemas.optionalMediumText,
    location: commonSchemas.optionalShortText,
    website: commonSchemas.url,
    languagePreference: commonSchemas.languageCode,
    timezone: commonSchemas.timezone,
    avatar: commonSchemas.fileUpload
  }),

  // Update notification preferences form validation
  updateNotifications: z.object({
    emailNotifications: z.boolean().default(true),
    marketingEmails: z.boolean().default(false),
    securityAlerts: z.boolean().default(true),
    weeklyDigest: z.boolean().default(false),
    cardViewNotifications: z.boolean().default(true),
    commentNotifications: z.boolean().default(true),
    mentionNotifications: z.boolean().default(true)
  }),

  // Update privacy settings form validation
  updatePrivacy: z.object({
    profileVisibility: z.enum(['public', 'private', 'contacts_only'], {
      errorMap: () => ({ message: 'Please select a valid visibility option' })
    }).default('public'),
    showOnlineStatus: z.boolean().default(true),
    allowDirectMessages: z.boolean().default(true),
    showInDirectory: z.boolean().default(true),
    analyticsConsent: z.boolean().default(true),
    marketingConsent: z.boolean().default(false),
    thirdPartyIntegrations: z.boolean().default(false)
  }),

  // Update accessibility settings form validation
  updateAccessibility: z.object({
    theme: commonSchemas.theme.default('auto'),
    highContrast: z.boolean().default(false),
    largeText: z.boolean().default(false),
    reduceMotion: z.boolean().default(false),
    screenReaderOptimized: z.boolean().default(false),
    keyboardNavigation: z.boolean().default(false)
  }),

  // GDPR data export request form validation
  requestDataExport: z.object({
    includeCards: z.boolean().default(true),
    includeAnalytics: z.boolean().default(true),
    includeAuditLogs: z.boolean().default(false),
    format: z.enum(['json', 'csv'], {
      errorMap: () => ({ message: 'Please select a valid format' })
    }).default('json'),
    emailWhenReady: z.boolean().default(true)
  }),

  // Account deletion request form validation
  requestAccountDeletion: z.object({
    password: z.string().min(1, 'Password is required to delete your account'),
    confirmDeletion: z.literal(true, {
      errorMap: () => ({ message: 'You must confirm that you want to delete your account' })
    }),
    reason: z.enum([
      'not_useful',
      'too_complex',
      'privacy_concerns',
      'found_alternative',
      'temporary_break',
      'other'
    ], {
      errorMap: () => ({ message: 'Please select a reason' })
    }),
    feedback: commonSchemas.optionalMediumText,
    keepBackup: z.boolean().default(false) // Whether to keep a backup for 30 days
  }),

  // Session management form validation
  manageSession: z.object({
    sessionId: commonSchemas.uuid,
    action: z.enum(['terminate', 'extend'], {
      errorMap: () => ({ message: 'Please select a valid action' })
    })
  }),

  // Bulk session management form validation
  manageSessions: z.object({
    action: z.enum(['terminate_all', 'terminate_others'], {
      errorMap: () => ({ message: 'Please select a valid action' })
    }),
    excludeCurrent: z.boolean().default(true)
  }),

  // Contact support form validation
  contactSupport: z.object({
    subject: commonSchemas.shortText,
    category: z.enum([
      'account_issues',
      'billing',
      'technical_support',
      'feature_request',
      'bug_report',
      'privacy_concern',
      'other'
    ], {
      errorMap: () => ({ message: 'Please select a category' })
    }),
    priority: z.enum(['low', 'medium', 'high'], {
      errorMap: () => ({ message: 'Please select a priority level' })
    }).default('medium'),
    message: commonSchemas.longText,
    attachments: z.array(commonSchemas.fileUpload).max(5).optional()
  }),

  // Invite user form validation (for admins)
  inviteUser: z.object({
    email: commonSchemas.email,
    firstName: commonSchemas.optionalName,
    lastName: commonSchemas.optionalName,
    role: z.enum(['user', 'admin'], {
      errorMap: () => ({ message: 'Please select a valid role' })
    }).default('user'),
    message: commonSchemas.optionalMediumText,
    sendWelcomeEmail: z.boolean().default(true)
  }),

  // User feedback form validation
  userFeedback: z.object({
    rating: z.number()
      .int('Rating must be a whole number')
      .min(1, 'Rating must be at least 1')
      .max(5, 'Rating must be at most 5'),
    category: z.enum([
      'user_experience',
      'features',
      'performance',
      'design',
      'customer_support',
      'overall'
    ], {
      errorMap: () => ({ message: 'Please select a category' })
    }),
    comment: commonSchemas.optionalMediumText,
    wouldRecommend: z.boolean(),
    improvements: commonSchemas.optionalMediumText,
    anonymous: z.boolean().default(false)
  })
};

// Type definitions for TypeScript
export type LoginFormData = z.infer<typeof authSchemas.login>;
export type RegisterFormData = z.infer<typeof authSchemas.register>;
export type ForgotPasswordFormData = z.infer<typeof authSchemas.forgotPassword>;
export type ResetPasswordFormData = z.infer<typeof authSchemas.resetPassword>;
export type ChangePasswordFormData = z.infer<typeof authSchemas.changePassword>;
export type UpdateProfileFormData = z.infer<typeof authSchemas.updateProfile>;
export type UpdateNotificationsFormData = z.infer<typeof authSchemas.updateNotifications>;
export type UpdatePrivacyFormData = z.infer<typeof authSchemas.updatePrivacy>;
export type UpdateAccessibilityFormData = z.infer<typeof authSchemas.updateAccessibility>;
export type ContactSupportFormData = z.infer<typeof authSchemas.contactSupport>;
export type UserFeedbackFormData = z.infer<typeof authSchemas.userFeedback>;