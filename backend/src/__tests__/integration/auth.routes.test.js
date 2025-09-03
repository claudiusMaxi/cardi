const request = require('supertest');
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Mock the database
const mockDb = {
  query: jest.fn()
};

jest.mock('../../database/db', () => mockDb);

// Import after mocking
const authRoutes = require('../../routes/auth');

describe('Auth Routes Integration Tests', () => {
  let app;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/auth', authRoutes);
    
    // Global error handler
    app.use((error, req, res, next) => {
      res.status(error.status || 500).json({
        error: error.message || 'Internal Server Error'
      });
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /auth/register', () => {
    const validRegisterData = {
      email: 'test@example.com',
      password: 'TestPassword123',
      firstName: 'John',
      lastName: 'Doe',
      gdprConsent: true
    };

    beforeEach(() => {
      // Mock successful database queries
      mockDb.query
        .mockResolvedValueOnce({ rows: [] }) // Check existing user - none found
        .mockResolvedValueOnce({ rows: [{ id: 'org-uuid' }] }) // Get organization
        .mockResolvedValueOnce({ // Create user
          rows: [{
            id: 'user-uuid',
            email: 'test@example.com',
            first_name: 'John',
            last_name: 'Doe',
            role: 'user',
            created_at: new Date()
          }]
        })
        .mockResolvedValueOnce({ rows: [] }); // Store session
    });

    it('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/auth/register')
        .send(validRegisterData)
        .expect(201);

      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user).toEqual({
        id: 'user-uuid',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user'
      });
    });

    it('should reject registration with invalid email', async () => {
      const invalidData = { ...validRegisterData, email: 'invalid-email' };

      const response = await request(app)
        .post('/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation Error');
      expect(response.body.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'email',
            message: expect.stringContaining('Invalid email format')
          })
        ])
      );
    });

    it('should reject registration with weak password', async () => {
      const invalidData = { ...validRegisterData, password: 'weak' };

      const response = await request(app)
        .post('/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'password'
          })
        ])
      );
    });

    it('should reject registration without GDPR consent', async () => {
      const invalidData = { ...validRegisterData, gdprConsent: false };

      const response = await request(app)
        .post('/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'gdprConsent'
          })
        ])
      );
    });

    it('should handle existing user conflict', async () => {
      // Mock existing user found
      mockDb.query.mockResolvedValueOnce({
        rows: [{ id: 'existing-user-uuid' }]
      });

      const response = await request(app)
        .post('/auth/register')
        .send(validRegisterData)
        .expect(409);

      expect(response.body).toEqual({
        error: 'User already exists'
      });
    });

    it('should handle database error gracefully', async () => {
      mockDb.query.mockRejectedValueOnce(new Error('Database connection failed'));

      const response = await request(app)
        .post('/auth/register')
        .send(validRegisterData)
        .expect(500);

      expect(response.body).toEqual({
        error: 'Registration failed'
      });
    });

    it('should hash password before storing', async () => {
      await request(app)
        .post('/auth/register')
        .send(validRegisterData);

      // Check that the password was hashed before storing
      const createUserCall = mockDb.query.mock.calls.find(call => 
        call[0].includes('INSERT INTO users')
      );
      
      expect(createUserCall).toBeDefined();
      const hashedPassword = createUserCall[1][1]; // Second parameter is password_hash
      expect(hashedPassword).not.toBe(validRegisterData.password);
      
      // Verify the hash is valid
      const isValid = await bcrypt.compare(validRegisterData.password, hashedPassword);
      expect(isValid).toBe(true);
    });
  });

  describe('POST /auth/login', () => {
    const validLoginData = {
      email: 'test@example.com',
      password: 'TestPassword123'
    };

    const mockUser = {
      id: 'user-uuid',
      email: 'test@example.com',
      password_hash: '$2b$12$hash', // Mock bcrypt hash
      first_name: 'John',
      last_name: 'Doe',
      role: 'user',
      is_active: true
    };

    beforeEach(async () => {
      // Create a real bcrypt hash for testing
      const hashedPassword = await bcrypt.hash('TestPassword123', 12);
      mockUser.password_hash = hashedPassword;
    });

    it('should login successfully with valid credentials', async () => {
      mockDb.query
        .mockResolvedValueOnce({ rows: [mockUser] }) // Find user
        .mockResolvedValueOnce({ rows: [] }) // Update last login
        .mockResolvedValueOnce({ rows: [] }); // Store session

      const response = await request(app)
        .post('/auth/login')
        .send(validLoginData)
        .expect(200);

      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      
      // Verify JWT token is valid
      const decoded = jwt.verify(response.body.accessToken, process.env.JWT_SECRET);
      expect(decoded.userId).toBe('user-uuid');
    });

    it('should login with rememberMe option', async () => {
      mockDb.query
        .mockResolvedValueOnce({ rows: [mockUser] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] });

      const loginDataWithRememberMe = { 
        ...validLoginData, 
        rememberMe: true 
      };

      const response = await request(app)
        .post('/auth/login')
        .send(loginDataWithRememberMe)
        .expect(200);

      // Check that session was created with longer expiration
      const sessionCall = mockDb.query.mock.calls.find(call => 
        call[0].includes('INSERT INTO sessions')
      );
      expect(sessionCall[0]).toContain('30 days'); // Extended session
    });

    it('should reject login with invalid email', async () => {
      const invalidData = { ...validLoginData, email: 'invalid-email' };

      const response = await request(app)
        .post('/auth/login')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation Error');
    });

    it('should reject login with empty password', async () => {
      const invalidData = { ...validLoginData, password: '' };

      const response = await request(app)
        .post('/auth/login')
        .send(invalidData)
        .expect(400);

      expect(response.body.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'password',
            message: 'Password is required'
          })
        ])
      );
    });

    it('should reject login with non-existent user', async () => {
      mockDb.query.mockResolvedValueOnce({ rows: [] }); // No user found

      const response = await request(app)
        .post('/auth/login')
        .send(validLoginData)
        .expect(401);

      expect(response.body).toEqual({
        error: 'Invalid credentials'
      });
    });

    it('should reject login with wrong password', async () => {
      mockDb.query.mockResolvedValueOnce({ rows: [mockUser] });

      const wrongPasswordData = { ...validLoginData, password: 'WrongPassword' };

      const response = await request(app)
        .post('/auth/login')
        .send(wrongPasswordData)
        .expect(401);

      expect(response.body).toEqual({
        error: 'Invalid credentials'
      });
    });

    it('should reject login for inactive user', async () => {
      const inactiveUser = { ...mockUser, is_active: false };
      mockDb.query.mockResolvedValueOnce({ rows: [inactiveUser] });

      const response = await request(app)
        .post('/auth/login')
        .send(validLoginData)
        .expect(401);

      expect(response.body).toEqual({
        error: 'Invalid credentials'
      });
    });

    it('should normalize email to lowercase', async () => {
      mockDb.query
        .mockResolvedValueOnce({ rows: [mockUser] })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [] });

      const uppercaseEmailData = { 
        ...validLoginData, 
        email: 'TEST@EXAMPLE.COM' 
      };

      await request(app)
        .post('/auth/login')
        .send(uppercaseEmailData)
        .expect(200);

      // Verify database was queried with lowercase email
      const findUserCall = mockDb.query.mock.calls[0];
      expect(findUserCall[1][0]).toBe('test@example.com');
    });
  });

  describe('POST /auth/refresh', () => {
    const mockRefreshToken = 'valid.refresh.token';
    const mockUserId = 'user-uuid';

    beforeEach(() => {
      // Mock JWT verification
      jest.spyOn(jwt, 'verify').mockReturnValue({ userId: mockUserId });
    });

    afterEach(() => {
      jwt.verify.mockRestore();
    });

    it('should refresh tokens successfully', async () => {
      mockDb.query
        .mockResolvedValueOnce({ // Find valid session
          rows: [{
            id: 'session-uuid',
            user_id: mockUserId,
            refresh_token: mockRefreshToken,
            expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          }]
        })
        .mockResolvedValueOnce({ rows: [] }); // Update session

      const response = await request(app)
        .post('/auth/refresh')
        .send({ refreshToken: mockRefreshToken })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.refreshToken).not.toBe(mockRefreshToken);
    });

    it('should reject empty refresh token', async () => {
      const response = await request(app)
        .post('/auth/refresh')
        .send({ refreshToken: '' })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation Error');
    });

    it('should reject invalid refresh token', async () => {
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      const response = await request(app)
        .post('/auth/refresh')
        .send({ refreshToken: 'invalid.token' })
        .expect(401);

      expect(response.body).toEqual({
        error: 'Token refresh failed'
      });
    });

    it('should reject expired session', async () => {
      mockDb.query.mockResolvedValueOnce({ rows: [] }); // No valid session found

      const response = await request(app)
        .post('/auth/refresh')
        .send({ refreshToken: mockRefreshToken })
        .expect(401);

      expect(response.body).toEqual({
        error: 'Invalid refresh token'
      });
    });
  });

  describe('Rate limiting', () => {
    it('should apply rate limiting to auth endpoints', async () => {
      const registerData = {
        email: 'test@example.com',
        password: 'TestPassword123',
        firstName: 'John',
        lastName: 'Doe',
        gdprConsent: true
      };

      // Mock database error to prevent actual registration
      mockDb.query.mockRejectedValue(new Error('Test error'));

      // Make 6 requests (limit is 5 per 15 minutes)
      const requests = Array(6).fill().map(() => 
        request(app)
          .post('/auth/register')
          .send(registerData)
      );

      const responses = await Promise.all(requests);
      
      // First 5 should fail with 500 (our mock error)
      // 6th should fail with 429 (rate limit)
      const rateLimitedResponse = responses.find(res => res.status === 429);
      expect(rateLimitedResponse).toBeDefined();
      expect(rateLimitedResponse.text).toContain('Too many authentication attempts');
    });
  });
});