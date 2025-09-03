const { z } = require('zod');

/**
 * Zod validation middleware for Express.js
 * Validates request body, query parameters, and route parameters using Zod schemas
 */

/**
 * Creates a validation middleware for request body
 * @param {z.ZodSchema} schema - Zod schema to validate against
 * @param {Object} options - Validation options
 * @returns {Function} Express middleware function
 */
const validateBody = (schema, options = {}) => {
  return async (req, res, next) => {
    try {
      // Parse and validate the request body
      const validatedData = await schema.parseAsync(req.body);
      
      // Replace the original body with validated data
      req.body = validatedData;
      
      // Add validation metadata to request
      req.validation = {
        ...req.validation,
        body: {
          validated: true,
          schema: schema._def,
          originalData: req.body
        }
      };
      
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Request body validation failed',
          details: formatZodErrors(error),
          ...(options.includeSchema && { schema: getSchemaDescription(schema) })
        });
      }
      
      // Unexpected error during validation
      console.error('Unexpected validation error:', error);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred during validation'
      });
    }
  };
};

/**
 * Creates a validation middleware for query parameters
 * @param {z.ZodSchema} schema - Zod schema to validate against
 * @param {Object} options - Validation options
 * @returns {Function} Express middleware function
 */
const validateQuery = (schema, options = {}) => {
  return async (req, res, next) => {
    try {
      // Parse and validate query parameters
      const validatedData = await schema.parseAsync(req.query);
      
      // Replace the original query with validated data
      req.query = validatedData;
      
      // Add validation metadata to request
      req.validation = {
        ...req.validation,
        query: {
          validated: true,
          schema: schema._def,
          originalData: req.query
        }
      };
      
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Query parameters validation failed',
          details: formatZodErrors(error),
          ...(options.includeSchema && { schema: getSchemaDescription(schema) })
        });
      }
      
      console.error('Unexpected validation error:', error);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred during validation'
      });
    }
  };
};

/**
 * Creates a validation middleware for route parameters
 * @param {z.ZodSchema} schema - Zod schema to validate against
 * @param {Object} options - Validation options
 * @returns {Function} Express middleware function
 */
const validateParams = (schema, options = {}) => {
  return async (req, res, next) => {
    try {
      // Parse and validate route parameters
      const validatedData = await schema.parseAsync(req.params);
      
      // Replace the original params with validated data
      req.params = validatedData;
      
      // Add validation metadata to request
      req.validation = {
        ...req.validation,
        params: {
          validated: true,
          schema: schema._def,
          originalData: req.params
        }
      };
      
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Route parameters validation failed',
          details: formatZodErrors(error),
          ...(options.includeSchema && { schema: getSchemaDescription(schema) })
        });
      }
      
      console.error('Unexpected validation error:', error);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred during validation'
      });
    }
  };
};

/**
 * Creates a comprehensive validation middleware for multiple request parts
 * @param {Object} schemas - Object containing schemas for body, query, and params
 * @param {Object} options - Validation options
 * @returns {Function} Express middleware function
 */
const validate = (schemas, options = {}) => {
  return async (req, res, next) => {
    const errors = {};
    
    try {
      // Initialize validation metadata
      req.validation = {};
      
      // Validate body if schema provided
      if (schemas.body) {
        try {
          const validatedBody = await schemas.body.parseAsync(req.body);
          req.body = validatedBody;
          req.validation.body = { validated: true };
        } catch (error) {
          if (error instanceof z.ZodError) {
            errors.body = formatZodErrors(error);
          }
        }
      }
      
      // Validate query if schema provided
      if (schemas.query) {
        try {
          const validatedQuery = await schemas.query.parseAsync(req.query);
          req.query = validatedQuery;
          req.validation.query = { validated: true };
        } catch (error) {
          if (error instanceof z.ZodError) {
            errors.query = formatZodErrors(error);
          }
        }
      }
      
      // Validate params if schema provided
      if (schemas.params) {
        try {
          const validatedParams = await schemas.params.parseAsync(req.params);
          req.params = validatedParams;
          req.validation.params = { validated: true };
        } catch (error) {
          if (error instanceof z.ZodError) {
            errors.params = formatZodErrors(error);
          }
        }
      }
      
      // If there are validation errors, return them
      if (Object.keys(errors).length > 0) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'One or more request parts failed validation',
          details: errors,
          ...(options.includeSchema && { 
            schemas: Object.keys(schemas).reduce((acc, key) => {
              acc[key] = getSchemaDescription(schemas[key]);
              return acc;
            }, {})
          })
        });
      }
      
      next();
    } catch (error) {
      console.error('Unexpected validation error:', error);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred during validation'
      });
    }
  };
};

/**
 * Creates a validation middleware for response data (optional, for API consistency)
 * @param {z.ZodSchema} schema - Zod schema to validate against
 * @param {Object} options - Validation options
 * @returns {Function} Express middleware function
 */
const validateResponse = (schema, options = {}) => {
  return (req, res, next) => {
    // Store original json method
    const originalJson = res.json;
    
    // Override json method to validate response
    res.json = function(data) {
      if (options.skipValidationInProduction && process.env.NODE_ENV === 'production') {
        return originalJson.call(this, data);
      }
      
      try {
        // Validate response data
        const validatedData = schema.parse(data);
        return originalJson.call(this, validatedData);
      } catch (error) {
        if (error instanceof z.ZodError) {
          console.error('Response validation failed:', formatZodErrors(error));
          
          if (options.strictResponse) {
            return originalJson.call(this, {
              error: 'Response Validation Error',
              message: 'Server response does not match expected format',
              details: formatZodErrors(error)
            });
          }
        }
        
        // In case of validation error, return original data with warning
        console.warn('Response validation failed, returning original data');
        return originalJson.call(this, data);
      }
    };
    
    next();
  };
};

/**
 * Formats Zod validation errors into a more readable format
 * @param {z.ZodError} zodError - The Zod error object
 * @returns {Array} Array of formatted error objects
 */
const formatZodErrors = (zodError) => {
  return zodError.errors.map(error => ({
    field: error.path.join('.') || 'root',
    message: error.message,
    code: error.code,
    received: error.received,
    expected: getExpectedType(error),
    ...(error.path.length > 0 && { path: error.path })
  }));
};

/**
 * Gets expected type information from Zod error
 * @param {Object} error - Zod error object
 * @returns {string} Expected type description
 */
const getExpectedType = (error) => {
  switch (error.code) {
    case z.ZodIssueCode.invalid_type:
      return error.expected;
    case z.ZodIssueCode.invalid_string:
      return error.validation ? `string (${error.validation})` : 'string';
    case z.ZodIssueCode.too_small:
      return `minimum ${error.minimum} ${error.type}`;
    case z.ZodIssueCode.too_big:
      return `maximum ${error.maximum} ${error.type}`;
    case z.ZodIssueCode.invalid_enum_value:
      return `one of: ${error.options?.join(', ') || 'valid enum value'}`;
    default:
      return 'valid value';
  }
};

/**
 * Gets a simplified schema description for error responses
 * @param {z.ZodSchema} schema - Zod schema
 * @returns {Object} Schema description
 */
const getSchemaDescription = (schema) => {
  try {
    // This is a simplified version - in production you might want more detailed schema introspection
    return {
      type: schema._def.typeName,
      description: 'Schema validation rules apply'
    };
  } catch (error) {
    return { type: 'unknown', description: 'Schema information unavailable' };
  }
};

/**
 * Utility function to create common parameter validation schemas
 */
const commonParamSchemas = {
  // UUID parameter validation
  uuidParam: z.object({
    id: z.string().uuid('Invalid UUID format')
  }),
  
  // Slug parameter validation
  slugParam: z.object({
    slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, 'Invalid slug format')
  }),
  
  // Pagination query validation
  paginationQuery: z.object({
    page: z.string().transform(val => parseInt(val, 10)).pipe(z.number().int().min(1)).default('1'),
    limit: z.string().transform(val => parseInt(val, 10)).pipe(z.number().int().min(1).max(100)).default('10'),
    search: z.string().optional()
  })
};

/**
 * Error handling middleware for validation errors that might not be caught
 */
const validationErrorHandler = (error, req, res, next) => {
  if (error instanceof z.ZodError) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Request validation failed',
      details: formatZodErrors(error)
    });
  }
  
  next(error);
};

module.exports = {
  validateBody,
  validateQuery,
  validateParams,
  validate,
  validateResponse,
  formatZodErrors,
  commonParamSchemas,
  validationErrorHandler
};