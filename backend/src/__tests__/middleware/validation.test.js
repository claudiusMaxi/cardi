const request = require('supertest');
const express = require('express');
const { z } = require('zod');
const { 
  validateBody, 
  validateQuery, 
  validateParams, 
  validate,
  formatZodErrors,
  validationErrorHandler 
} = require('../../middleware/validation');

describe('Validation Middleware', () => {
  let app;

  beforeEach(() => {
    app = express();
    app.use(express.json());
  });

  describe('validateBody middleware', () => {
    const testSchema = z.object({
      name: z.string().min(1, 'Name is required'),
      email: z.string().email('Invalid email'),
      age: z.number().int().min(18, 'Must be at least 18')
    });

    beforeEach(() => {
      app.post('/test', validateBody(testSchema), (req, res) => {
        res.json({ success: true, data: req.body });
      });
    });

    it('should validate valid request body', async () => {
      const validData = {
        name: 'John Doe',
        email: 'john@example.com',
        age: 25
      };

      const response = await request(app)
        .post('/test')
        .send(validData)
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: validData
      });
    });

    it('should reject invalid request body with validation errors', async () => {
      const invalidData = {
        name: '',
        email: 'invalid-email',
        age: 15
      };

      const response = await request(app)
        .post('/test')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation Error');
      expect(response.body).toHaveProperty('message', 'Request body validation failed');
      expect(response.body).toHaveProperty('details');
      expect(response.body.details).toHaveLength(3);
    });

    it('should handle missing required fields', async () => {
      const response = await request(app)
        .post('/test')
        .send({})
        .expect(400);

      expect(response.body.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: 'name' }),
          expect.objectContaining({ field: 'email' }),
          expect.objectContaining({ field: 'age' })
        ])
      );
    });

    it('should handle type coercion when possible', async () => {
      const dataWithStringAge = {
        name: 'John Doe',
        email: 'john@example.com',
        age: '25' // string instead of number
      };

      const response = await request(app)
        .post('/test')
        .send(dataWithStringAge)
        .expect(400); // Zod doesn't auto-coerce by default

      expect(response.body).toHaveProperty('error', 'Validation Error');
    });
  });

  describe('validateQuery middleware', () => {
    const querySchema = z.object({
      page: z.string().transform(val => parseInt(val, 10)).pipe(z.number().int().min(1)),
      limit: z.string().transform(val => parseInt(val, 10)).pipe(z.number().int().min(1).max(100)),
      search: z.string().optional()
    });

    beforeEach(() => {
      app.get('/test', validateQuery(querySchema), (req, res) => {
        res.json({ success: true, query: req.query });
      });
    });

    it('should validate valid query parameters', async () => {
      const response = await request(app)
        .get('/test')
        .query({ page: '1', limit: '10', search: 'test' })
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        query: {
          page: 1,
          limit: 10,
          search: 'test'
        }
      });
    });

    it('should reject invalid query parameters', async () => {
      const response = await request(app)
        .get('/test')
        .query({ page: '0', limit: '200' })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation Error');
      expect(response.body).toHaveProperty('message', 'Query parameters validation failed');
    });

    it('should handle missing optional parameters', async () => {
      const response = await request(app)
        .get('/test')
        .query({ page: '1', limit: '10' })
        .expect(200);

      expect(response.body.query).toEqual({
        page: 1,
        limit: 10
      });
    });
  });

  describe('validateParams middleware', () => {
    const paramsSchema = z.object({
      id: z.string().uuid('Invalid UUID format'),
      slug: z.string().min(1).regex(/^[a-z0-9-]+$/, 'Invalid slug format')
    });

    beforeEach(() => {
      app.get('/test/:id/:slug', validateParams(paramsSchema), (req, res) => {
        res.json({ success: true, params: req.params });
      });
    });

    it('should validate valid route parameters', async () => {
      const validId = '550e8400-e29b-41d4-a716-446655440000';
      const validSlug = 'test-slug-123';

      const response = await request(app)
        .get(`/test/${validId}/${validSlug}`)
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        params: {
          id: validId,
          slug: validSlug
        }
      });
    });

    it('should reject invalid UUID format', async () => {
      const response = await request(app)
        .get('/test/invalid-uuid/valid-slug')
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation Error');
      expect(response.body.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'id',
            message: 'Invalid UUID format'
          })
        ])
      );
    });

    it('should reject invalid slug format', async () => {
      const validId = '550e8400-e29b-41d4-a716-446655440000';
      
      const response = await request(app)
        .get(`/test/${validId}/Invalid_Slug!`)
        .expect(400);

      expect(response.body.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'slug',
            message: 'Invalid slug format'
          })
        ])
      );
    });
  });

  describe('comprehensive validate middleware', () => {
    const schemas = {
      body: z.object({
        title: z.string().min(1, 'Title is required')
      }),
      query: z.object({
        page: z.string().transform(val => parseInt(val, 10)).pipe(z.number().int().min(1))
      }),
      params: z.object({
        id: z.string().uuid()
      })
    };

    beforeEach(() => {
      app.post('/test/:id', validate(schemas), (req, res) => {
        res.json({ 
          success: true, 
          body: req.body,
          query: req.query,
          params: req.params
        });
      });
    });

    it('should validate all request parts simultaneously', async () => {
      const validId = '550e8400-e29b-41d4-a716-446655440000';
      
      const response = await request(app)
        .post(`/test/${validId}`)
        .query({ page: '1' })
        .send({ title: 'Test Title' })
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        body: { title: 'Test Title' },
        query: { page: 1 },
        params: { id: validId }
      });
    });

    it('should return errors for multiple validation failures', async () => {
      const response = await request(app)
        .post('/test/invalid-uuid')
        .query({ page: '0' })
        .send({ title: '' })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation Error');
      expect(response.body).toHaveProperty('details');
      
      // Should have errors for body, query, and params
      expect(response.body.details).toHaveProperty('body');
      expect(response.body.details).toHaveProperty('query');
      expect(response.body.details).toHaveProperty('params');
    });
  });

  describe('formatZodErrors utility', () => {
    it('should format simple validation error', () => {
      const zodError = new z.ZodError([
        {
          code: z.ZodIssueCode.too_small,
          minimum: 1,
          type: 'string',
          inclusive: true,
          message: 'String must contain at least 1 character(s)',
          path: ['name']
        }
      ]);

      const formatted = formatZodErrors(zodError);
      
      expect(formatted).toHaveLength(1);
      expect(formatted[0]).toEqual({
        field: 'name',
        message: 'String must contain at least 1 character(s)',
        code: 'too_small',
        received: undefined,
        expected: 'minimum 1 string',
        path: ['name']
      });
    });

    it('should format nested field errors', () => {
      const zodError = new z.ZodError([
        {
          code: z.ZodIssueCode.invalid_string,
          validation: 'email',
          message: 'Invalid email',
          path: ['user', 'email']
        }
      ]);

      const formatted = formatZodErrors(zodError);
      
      expect(formatted[0]).toEqual({
        field: 'user.email',
        message: 'Invalid email',
        code: 'invalid_string',
        received: undefined,
        expected: 'string (email)',
        path: ['user', 'email']
      });
    });
  });

  describe('validationErrorHandler middleware', () => {
    beforeEach(() => {
      app.get('/test', (req, res, next) => {
        const error = new z.ZodError([
          {
            code: z.ZodIssueCode.invalid_type,
            expected: 'string',
            received: 'number',
            path: ['name'],
            message: 'Expected string, received number'
          }
        ]);
        next(error);
      });
      
      app.use(validationErrorHandler);
      
      // Generic error handler
      app.use((error, req, res, next) => {
        res.status(500).json({ error: 'Internal Server Error' });
      });
    });

    it('should handle ZodError and return formatted response', async () => {
      const response = await request(app)
        .get('/test')
        .expect(400);

      expect(response.body).toEqual({
        error: 'Validation Error',
        message: 'Request validation failed',
        details: [
          {
            field: 'name',
            message: 'Expected string, received number',
            code: 'invalid_type',
            received: 'number',
            expected: 'string',
            path: ['name']
          }
        ]
      });
    });

    it('should pass non-ZodError to next middleware', async () => {
      app.get('/other-error', (req, res, next) => {
        next(new Error('Some other error'));
      });

      const response = await request(app)
        .get('/other-error')
        .expect(500);

      expect(response.body).toEqual({
        error: 'Internal Server Error'
      });
    });
  });
});