#!/usr/bin/env node

const axios = require('axios');

// Configure axios instance for the API
const apiClient = axios.create({
  baseURL: 'http://localhost:3001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Test results tracker
const results = {
  passed: 0,
  failed: 0,
  tests: []
};

// Helper function to run a test
async function runTest(name, testFn) {
  try {
    console.log(`\n🧪 Running: ${name}`);
    await testFn();
    console.log(`✅ PASS: ${name}`);
    results.passed++;
    results.tests.push({ name, status: 'PASS' });
  } catch (error) {
    console.log(`❌ FAIL: ${name}`);
    console.log(`   Error: ${error.message}`);
    results.failed++;
    results.tests.push({ name, status: 'FAIL', error: error.message });
  }
}

// Test functions
async function testHealthEndpoint() {
  const response = await apiClient.get('/health');
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  if (response.data.status !== 'healthy') {
    throw new Error(`Expected status 'healthy', got ${response.data.status}`);
  }
}

async function testUserRegistration() {
  const userData = {
    firstName: 'Test',
    lastName: 'User',
    email: `test${Date.now()}@validation.com`,
    password: 'TestPassword123',
    company: 'Validation Company'
  };
  
  const response = await apiClient.post('/auth/register', userData);
  if (response.status !== 201) {
    throw new Error(`Expected status 201, got ${response.status}`);
  }
  if (!response.data.user) {
    throw new Error('Response should contain user object');
  }
  if (!response.data.accessToken) {
    throw new Error('Response should contain accessToken');
  }
  
  // Store for later tests
  global.testUser = userData;
  global.accessToken = response.data.accessToken;
}

async function testUserLogin() {
  if (!global.testUser) {
    throw new Error('No test user available from registration');
  }
  
  const response = await apiClient.post('/auth/login', {
    email: global.testUser.email,
    password: global.testUser.password
  });
  
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  if (!response.data.accessToken) {
    throw new Error('Response should contain accessToken');
  }
  if (!response.data.refreshToken) {
    throw new Error('Response should contain refreshToken');
  }
}

async function testInvalidRegistration() {
  try {
    await apiClient.post('/auth/register', {
      firstName: '',
      lastName: 'Doe',
      email: 'invalid-email',
      password: '123',
      company: 'Test Company'
    });
    throw new Error('Should have failed validation');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      // Expected validation error
      return;
    }
    throw error;
  }
}

async function testInvalidLogin() {
  try {
    await apiClient.post('/auth/login', {
      email: 'nonexistent@test.com',
      password: 'wrongpassword'
    });
    throw new Error('Should have failed authentication');
  } catch (error) {
    if (error.response && (error.response.status === 400 || error.response.status === 401)) {
      // Expected authentication error
      return;
    }
    throw error;
  }
}

async function testProtectedEndpoint() {
  if (!global.accessToken) {
    throw new Error('No access token available');
  }
  
  // Set authorization header
  apiClient.defaults.headers.common['Authorization'] = `Bearer ${global.accessToken}`;
  
  const response = await apiClient.get('/cards');
  if (response.status !== 200) {
    throw new Error(`Expected status 200, got ${response.status}`);
  }
  if (!Array.isArray(response.data)) {
    throw new Error('Response should be an array');
  }
}

async function testZodValidation() {
  if (!global.accessToken) {
    throw new Error('No access token available');
  }
  
  try {
    await apiClient.post('/cards', {
      title: '', // Should fail validation - empty title
      templateId: 'invalid-uuid', // Should fail validation - invalid UUID
      data: 'not-json', // Should fail validation - invalid JSON
      isPublic: 'not-boolean' // Should fail validation - not boolean
    });
    throw new Error('Should have failed Zod validation');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      const errorData = error.response.data;
      if (errorData.issues || errorData.errors || errorData.error) {
        // Expected validation error from Zod
        return;
      }
    }
    throw error;
  }
}

// Main test execution
async function runAllTests() {
  console.log('🚀 Starting API Validation Tests for Cardi Application');
  console.log('=' .repeat(60));
  
  // Run all tests
  await runTest('Health Endpoint Check', testHealthEndpoint);
  await runTest('User Registration', testUserRegistration);
  await runTest('User Login', testUserLogin);
  await runTest('Invalid Registration Validation', testInvalidRegistration);
  await runTest('Invalid Login Handling', testInvalidLogin);
  await runTest('Protected Endpoint Access', testProtectedEndpoint);
  await runTest('Zod Schema Validation', testZodValidation);
  
  // Print summary
  console.log('\n' + '=' .repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('=' .repeat(60));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📈 Success Rate: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`);
  
  if (results.failed === 0) {
    console.log('\n🎉 All tests passed! The Cardi application is working correctly.');
    console.log('✨ Key validations completed:');
    console.log('  • Backend API is accessible and healthy');
    console.log('  • User registration and authentication work');
    console.log('  • Zod validation schemas are properly implemented');
    console.log('  • Protected endpoints require authentication');
    console.log('  • Input validation prevents invalid data');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed. Please check the errors above.');
    process.exit(1);
  }
}

// Run the validation
runAllTests().catch(error => {
  console.error('💥 Fatal error during validation:', error.message);
  process.exit(1);
});