const { Pool } = require('pg');

// Set test environment
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgresql://postgres:postgres123@localhost:5432/cardi_test';
process.env.JWT_SECRET = 'test-jwt-secret-key';
process.env.JWT_REFRESH_SECRET = 'test-jwt-refresh-secret-key';
process.env.REDIS_URL = 'redis://localhost:6379/1'; // Use database 1 for tests

// Mock database pool for tests
let testPool;

beforeAll(async () => {
  // Create test database connection
  testPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: false
  });
  
  // Initialize test database schema if needed
  try {
    await testPool.query('SELECT 1');
    console.log('Test database connected successfully');
  } catch (error) {
    console.warn('Test database not available, using mocked database');
  }
});

afterAll(async () => {
  // Clean up database connections
  if (testPool) {
    await testPool.end();
  }
});

// Mock external services for tests
jest.mock('redis', () => ({
  createClient: jest.fn(() => ({
    connect: jest.fn(),
    disconnect: jest.fn(),
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    expire: jest.fn(),
    flushdb: jest.fn()
  }))
}));

// Mock email service
jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({
    sendMail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' })
  }))
}));

// Mock QR code generation
jest.mock('qrcode', () => ({
  toDataURL: jest.fn().mockResolvedValue('data:image/png;base64,mock-qr-code')
}));

// Global test utilities
global.testUtils = {
  // Generate test user data
  generateUserData: (overrides = {}) => ({
    email: 'test@example.com',
    password: 'TestPassword123',
    firstName: 'Test',
    lastName: 'User',
    gdprConsent: true,
    ...overrides
  }),
  
  // Generate test card data
  generateCardData: (overrides = {}) => ({
    title: 'Test Card',
    templateId: '550e8400-e29b-41d4-a716-446655440000',
    data: {
      name: 'Test User',
      title: 'Software Engineer',
      company: 'Test Corp',
      email: 'test@example.com',
      phone: '+1-555-0123'
    },
    socialLinks: {},
    ...overrides
  }),
  
  // Generate JWT token for testing
  generateTestToken: (userId = '550e8400-e29b-41d4-a716-446655440000') => {
    const jwt = require('jsonwebtoken');
    return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '1h' });
  },
  
  // Clean database tables (for integration tests)
  cleanDatabase: async () => {
    if (testPool) {
      await testPool.query('TRUNCATE TABLE sessions RESTART IDENTITY CASCADE');
      await testPool.query('TRUNCATE TABLE card_analytics RESTART IDENTITY CASCADE');
      await testPool.query('TRUNCATE TABLE business_cards RESTART IDENTITY CASCADE');
      await testPool.query('TRUNCATE TABLE audit_logs RESTART IDENTITY CASCADE');
      await testPool.query('TRUNCATE TABLE users RESTART IDENTITY CASCADE');
      await testPool.query('TRUNCATE TABLE organizations RESTART IDENTITY CASCADE');
    }
  },
  
  // Create test organization
  createTestOrganization: async (name = 'Test Organization') => {
    if (!testPool) return { id: '550e8400-e29b-41d4-a716-446655440001' };
    
    const result = await testPool.query(
      'INSERT INTO organizations (name) VALUES ($1) RETURNING *',
      [name]
    );
    return result.rows[0];
  },
  
  // Create test user
  createTestUser: async (userData = {}) => {
    if (!testPool) return { 
      id: '550e8400-e29b-41d4-a716-446655440000',
      email: 'test@example.com',
      role: 'user'
    };
    
    const bcrypt = require('bcrypt');
    const defaultData = global.testUtils.generateUserData(userData);
    const passwordHash = await bcrypt.hash(defaultData.password, 10);
    
    // Create organization first
    const org = await global.testUtils.createTestOrganization();
    
    const result = await testPool.query(`
      INSERT INTO users (email, password_hash, first_name, last_name, organization_id, gdpr_consent, gdpr_consent_date)
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
      RETURNING id, email, first_name, last_name, role, organization_id, created_at
    `, [
      defaultData.email,
      passwordHash,
      defaultData.firstName,
      defaultData.lastName,
      org.id,
      defaultData.gdprConsent
    ]);
    
    return result.rows[0];
  },
  
  // Create test template
  createTestTemplate: async (templateData = {}) => {
    if (!testPool) return { id: '550e8400-e29b-41d4-a716-446655440002' };
    
    const defaultTemplate = {
      name: 'Test Template',
      description: 'A test template',
      htmlStructure: '<div>{{name}}</div>',
      cssStyles: '.card { background: white; }',
      ...templateData
    };
    
    const result = await testPool.query(`
      INSERT INTO templates (name, description, html_structure, css_styles)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [
      defaultTemplate.name,
      defaultTemplate.description,
      defaultTemplate.htmlStructure,
      defaultTemplate.cssStyles
    ]);
    
    return result.rows[0];
  }
};

// Set longer timeout for database operations
jest.setTimeout(30000);

// Suppress console.log in tests unless DEBUG is set
if (!process.env.DEBUG) {
  global.console = {
    ...console,
    log: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: console.error // Keep errors visible
  };
}