const { z } = require('zod');

// Common validation patterns
const commonSchemas = {
  // UUID validation
  uuid: z.string().uuid('Invalid UUID format'),
  
  // Email validation
  email: z.string().email('Invalid email format').toLowerCase(),
  
  // Password validation
  password: z.string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  // Slug validation (for business card URLs)
  slug: z.string()
    .min(1, 'Slug is required')
    .max(100, 'Slug must be less than 100 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  
  // Optional slug (for card creation)
  optionalSlug: z.string()
    .max(100, 'Slug must be less than 100 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
  
  // Phone number validation (international format)
  phone: z.string()
    .min(1, 'Phone number is required')
    .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Invalid phone number format'),
  
  // Optional phone number
  optionalPhone: z.string()
    .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Invalid phone number format')
    .optional(),
  
  // URL validation
  url: z.string().url('Invalid URL format'),
  
  // Optional URL
  optionalUrl: z.string().url('Invalid URL format').optional().or(z.literal('')),
  
  // Text fields with length limits
  shortText: z.string().min(1).max(200).trim(),
  mediumText: z.string().min(1).max(500).trim(),
  longText: z.string().min(1).max(2000).trim(),
  
  // Optional text fields
  optionalShortText: z.string().max(200).trim().optional(),
  optionalMediumText: z.string().max(500).trim().optional(),
  optionalLongText: z.string().max(2000).trim().optional(),
  
  // Name validation
  name: z.string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .trim()
    .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes'),
  
  // Pagination parameters
  pagination: z.object({
    page: z.string().transform((val) => parseInt(val, 10)).pipe(z.number().int().min(1)).default('1'),
    limit: z.string().transform((val) => parseInt(val, 10)).pipe(z.number().int().min(1).max(100)).default('10'),
    search: z.string().optional()
  }),
  
  // Boolean string conversion (for form data)
  booleanString: z.string().transform((val) => val === 'true'),
  
  // Optional boolean string
  optionalBooleanString: z.string().transform((val) => val === 'true').optional(),
  
  // Date validation
  isoDate: z.string().datetime('Invalid date format'),
  
  // Social media handles
  socialHandle: z.string()
    .min(1)
    .max(100)
    .regex(/^@?[\w.-]+$/, 'Invalid social media handle format'),
  
  // Optional social media handle
  optionalSocialHandle: z.string()
    .max(100)
    .regex(/^@?[\w.-]+$/, 'Invalid social media handle format')
    .optional()
    .or(z.literal('')),
  
  // Role validation
  userRole: z.enum(['super_admin', 'org_admin', 'user', 'viewer'], {
    errorMap: () => ({ message: 'Invalid user role' })
  }),
  
  // Audit action validation
  auditAction: z.enum(['create', 'read', 'update', 'delete', 'login', 'logout', 'export', 'consent'], {
    errorMap: () => ({ message: 'Invalid audit action' })
  }),
  
  // IP address validation
  ipAddress: z.string().ip('Invalid IP address'),
  
  // Country code validation (ISO 3166-1 alpha-2)
  countryCode: z.string().length(2, 'Country code must be 2 characters').toUpperCase(),
  
  // Language code validation (ISO 639-1)
  languageCode: z.string().length(2, 'Language code must be 2 characters').toLowerCase(),
  
  // GDPR consent validation
  gdprConsent: z.literal(true, {
    errorMap: () => ({ message: 'GDPR consent is required' })
  }),
  
  // JSON object validation
  jsonObject: z.record(z.any()).default({}),
  
  // Array of UUIDs
  uuidArray: z.array(z.string().uuid()),
  
  // Optional array of UUIDs
  optionalUuidArray: z.array(z.string().uuid()).optional(),
  
  // Coordinates for location
  coordinates: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180)
  }),
  
  // File upload validation
  fileUpload: z.object({
    filename: z.string().min(1).max(255),
    mimetype: z.string().refine(
      (mime) => ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'].includes(mime),
      'Invalid file type. Only JPEG, PNG, WebP, and SVG are allowed'
    ),
    size: z.number().max(10 * 1024 * 1024, 'File size must be less than 10MB')
  })
};

module.exports = { commonSchemas };