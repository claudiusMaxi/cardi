import { z } from 'zod';

// Common validation patterns for frontend
export const commonSchemas = {
  // Email validation
  email: z.string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address')
    .toLowerCase(),

  // Password validation
  password: z.string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one lowercase letter, one uppercase letter, and one number'
    ),

  // Confirm password validation
  confirmPassword: z.string().min(1, 'Please confirm your password'),

  // Name validation
  name: z.string()
    .min(1, 'This field is required')
    .max(100, 'Name must be less than 100 characters')
    .trim()
    .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes'),

  // Optional name
  optionalName: z.string()
    .max(100, 'Name must be less than 100 characters')
    .trim()
    .regex(/^[a-zA-Z\s'-]*$/, 'Name can only contain letters, spaces, hyphens, and apostrophes')
    .optional()
    .or(z.literal('')),

  // Phone number validation
  phone: z.string()
    .min(1, 'Phone number is required')
    .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number'),

  // Optional phone number
  optionalPhone: z.string()
    .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number')
    .optional()
    .or(z.literal('')),

  // URL validation
  url: z.string()
    .url('Please enter a valid URL')
    .optional()
    .or(z.literal('')),

  // Required URL
  requiredUrl: z.string()
    .min(1, 'URL is required')
    .url('Please enter a valid URL'),

  // Slug validation
  slug: z.string()
    .min(1, 'Slug is required')
    .max(100, 'Slug must be less than 100 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .refine(val => !val.startsWith('-') && !val.endsWith('-'), {
      message: 'Slug cannot start or end with a hyphen'
    }),

  // Optional slug
  optionalSlug: z.string()
    .max(100, 'Slug must be less than 100 characters')
    .regex(/^[a-z0-9-]*$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .refine(val => val === '' || (!val.startsWith('-') && !val.endsWith('-')), {
      message: 'Slug cannot start or end with a hyphen'
    })
    .optional()
    .or(z.literal('')),

  // Text fields with different lengths
  shortText: z.string()
    .min(1, 'This field is required')
    .max(200, 'Text must be less than 200 characters')
    .trim(),

  mediumText: z.string()
    .min(1, 'This field is required')
    .max(500, 'Text must be less than 500 characters')
    .trim(),

  longText: z.string()
    .min(1, 'This field is required')
    .max(2000, 'Text must be less than 2000 characters')
    .trim(),

  // Optional text fields
  optionalShortText: z.string()
    .max(200, 'Text must be less than 200 characters')
    .trim()
    .optional()
    .or(z.literal('')),

  optionalMediumText: z.string()
    .max(500, 'Text must be less than 500 characters')
    .trim()
    .optional()
    .or(z.literal('')),

  optionalLongText: z.string()
    .max(2000, 'Text must be less than 2000 characters')
    .trim()
    .optional()
    .or(z.literal('')),

  // Boolean validation
  boolean: z.boolean(),

  // String to boolean conversion
  booleanString: z.union([
    z.boolean(),
    z.string().transform(val => val === 'true'),
    z.literal('true').transform(() => true),
    z.literal('false').transform(() => false),
  ]),

  // UUID validation
  uuid: z.string().uuid('Invalid ID format'),

  // Color validation (hex colors)
  color: z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Please enter a valid hex color (e.g., #FF5733)')
    .optional()
    .or(z.literal('')),

  // Required color
  requiredColor: z.string()
    .min(1, 'Color is required')
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Please enter a valid hex color (e.g., #FF5733)'),

  // File upload validation
  fileUpload: z.object({
    file: z.instanceof(File, { message: 'Please select a file' })
      .refine(file => file.size <= 10 * 1024 * 1024, {
        message: 'File size must be less than 10MB'
      })
      .refine(file => ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'].includes(file.type), {
        message: 'Only JPEG, PNG, WebP, and SVG files are allowed'
      }),
    alt: z.string().max(200, 'Alt text must be less than 200 characters').optional()
  }).optional(),

  // Social media handle validation
  socialHandle: z.string()
    .max(100, 'Handle must be less than 100 characters')
    .regex(/^@?[\w.-]*$/, 'Invalid social media handle format')
    .optional()
    .or(z.literal('')),

  // Array of strings (for tags, skills, etc.)
  stringArray: z.array(z.string().min(1).max(50))
    .max(20, 'Too many items (maximum 20)')
    .optional(),

  // Time validation (HH:MM format)
  time: z.string()
    .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format')
    .optional()
    .or(z.literal('')),

  // Language code validation
  languageCode: z.enum(['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko'], {
    errorMap: () => ({ message: 'Please select a valid language' })
  }).optional(),

  // Theme validation
  theme: z.enum(['light', 'dark', 'auto'], {
    errorMap: () => ({ message: 'Please select a valid theme' })
  }).optional(),

  // Date validation
  date: z.string()
    .min(1, 'Date is required')
    .refine(val => !isNaN(Date.parse(val)), {
      message: 'Please enter a valid date'
    }),

  // Optional date
  optionalDate: z.string()
    .refine(val => val === '' || !isNaN(Date.parse(val)), {
      message: 'Please enter a valid date'
    })
    .optional()
    .or(z.literal('')),

  // Country code validation (common countries)
  countryCode: z.enum(['US', 'CA', 'GB', 'DE', 'FR', 'ES', 'IT', 'AU', 'JP', 'CN', 'IN', 'BR', 'MX', 'RU'], {
    errorMap: () => ({ message: 'Please select a valid country' })
  }).optional(),

  // Timezone validation (common timezones)
  timezone: z.enum([
    'America/New_York',
    'America/Chicago', 
    'America/Denver',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Asia/Kolkata',
    'Australia/Sydney',
    'UTC'
  ], {
    errorMap: () => ({ message: 'Please select a valid timezone' })
  }).optional(),

  // Pagination schema
  pagination: z.object({
    page: z.number().int().min(1).default(1),
    limit: z.number().int().min(1).max(100).default(10)
  })
};

// Utility function to create password confirmation schema
export const createPasswordConfirmationSchema = (passwordField = 'password') => {
  return z.object({
    [passwordField]: commonSchemas.password,
    confirmPassword: commonSchemas.confirmPassword
  }).refine(data => data[passwordField] === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  });
};

// Utility function to create conditional required field
export const createConditionalRequired = (condition: (data: any) => boolean, schema: z.ZodType<any>) => {
  return z.union([
    schema,
    z.string().optional()
  ]).refine((val, ctx) => {
    if (condition(ctx.parent) && (!val || val === '')) {
      return false;
    }
    return true;
  }, {
    message: 'This field is required'
  });
};