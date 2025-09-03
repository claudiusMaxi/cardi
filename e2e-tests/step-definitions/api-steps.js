const { Given, When, Then } = require('@cucumber/cucumber');
const expect = require('expect');

// API setup steps
Given('the backend API is accessible', async function () {
  try {
    const response = await this.apiClient.get('/health');
    expect(response.status).toBe(200);
    this.testData.apiAccessible = true;
  } catch (error) {
    throw new Error('Backend API is not accessible: ' + error.message);
  }
});

Given('I have test user data:', async function (dataTable) {
  const userData = {};
  const rows = dataTable.hashes();
  
  for (const row of rows) {
    const field = Object.keys(row)[0];
    const value = row[field];
    userData[field] = value;
  }
  
  this.testData.testUserData = userData;
});

Given('I have a registered user with email {string}', async function (email) {
  try {
    const userData = {
      firstName: 'Test',
      lastName: 'User',
      email: email,
      password: 'TestPassword123',
      company: 'Test Company'
    };
    
    await this.apiRequest('POST', '/auth/register', userData);
    this.testData.registeredUser = userData;
  } catch (error) {
    // User might already exist, which is fine for this test
    console.log('User registration skipped (might already exist)');
    this.testData.registeredUser = {
      email: email,
      password: 'TestPassword123'
    };
  }
});

Given('I am authenticated via API', async function () {
  const testData = this.generateTestData();
  
  // Register user if needed
  try {
    await this.apiRequest('POST', '/auth/register', {
      firstName: testData.firstName,
      lastName: testData.lastName,
      email: testData.email,
      password: testData.password,
      company: testData.companyName
    });
  } catch (error) {
    // User might already exist
  }
  
  // Login to get token
  const response = await this.apiRequest('POST', '/auth/login', {
    email: testData.email,
    password: testData.password
  });
  
  this.authToken = response.accessToken;
  this.apiClient.defaults.headers.common['Authorization'] = `Bearer ${this.authToken}`;
  this.testData.authenticatedUser = testData;
});

Given('I have created a card via API', async function () {
  const cardData = {
    title: 'Test Card',
    templateId: 1,
    data: JSON.stringify({ name: 'Test User', email: 'test@example.com' }),
    isPublic: true,
    analyticsEnabled: true
  };
  
  try {
    const response = await this.apiRequest('POST', '/cards', cardData);
    this.testData.createdCard = response;
  } catch (error) {
    console.log('Failed to create card via API:', error.message);
    throw error;
  }
});

// API request steps
When('I make a GET request to {string}', async function (endpoint) {
  try {
    const response = await this.apiClient.get(endpoint);
    this.testData.lastResponse = response;
    this.testData.lastResponseStatus = response.status;
    this.testData.lastResponseData = response.data;
  } catch (error) {
    this.testData.lastResponse = error.response;
    this.testData.lastResponseStatus = error.response?.status;
    this.testData.lastResponseData = error.response?.data;
  }
});

When('I make a POST request to {string} with the user data', async function (endpoint) {
  if (!this.testData.testUserData) {
    throw new Error('No test user data available');
  }
  
  try {
    const response = await this.apiClient.post(endpoint, this.testData.testUserData);
    this.testData.lastResponse = response;
    this.testData.lastResponseStatus = response.status;
    this.testData.lastResponseData = response.data;
  } catch (error) {
    this.testData.lastResponse = error.response;
    this.testData.lastResponseStatus = error.response?.status;
    this.testData.lastResponseData = error.response?.data;
  }
});

When('I make a POST request to {string} with:', async function (endpoint, dataTable) {
  const requestData = {};
  const rows = dataTable.hashes();
  
  for (const row of rows) {
    const field = Object.keys(row)[0];
    const value = row[field];
    // Try to parse JSON if the value looks like JSON
    if (value.startsWith('{') && value.endsWith('}')) {
      try {
        requestData[field] = JSON.parse(value);
      } catch (e) {
        requestData[field] = value;
      }
    } else {
      requestData[field] = value;
    }
  }
  
  try {
    const response = await this.apiClient.post(endpoint, requestData);
    this.testData.lastResponse = response;
    this.testData.lastResponseStatus = response.status;
    this.testData.lastResponseData = response.data;
  } catch (error) {
    this.testData.lastResponse = error.response;
    this.testData.lastResponseStatus = error.response?.status;
    this.testData.lastResponseData = error.response?.data;
  }
});

// API response assertions
Then('the response status should be {int}', function (expectedStatus) {
  expect(this.testData.lastResponseStatus).toBe(expectedStatus);
});

Then('the response should contain {string}', function (fieldName) {
  expect(this.testData.lastResponseData).toHaveProperty(fieldName);
});

Then('the response status field should be {string}', function (expectedStatus) {
  expect(this.testData.lastResponseData.status).toBe(expectedStatus);
});

Then('the response should contain validation errors', function () {
  const responseData = this.testData.lastResponseData;
  
  // Check for various error formats
  const hasErrors = 
    responseData.errors || 
    responseData.error || 
    responseData.message ||
    (responseData.issues && Array.isArray(responseData.issues));
    
  expect(hasErrors).toBeTruthy();
});

Then('I should store the access token for further requests', function () {
  const accessToken = this.testData.lastResponseData.accessToken;
  expect(accessToken).toBeTruthy();
  
  this.authToken = accessToken;
  this.apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
});

Then('the response should be an array', function () {
  expect(Array.isArray(this.testData.lastResponseData)).toBe(true);
});

Then('the response should contain at least one card', function () {
  const data = this.testData.lastResponseData;
  expect(Array.isArray(data)).toBe(true);
  expect(data.length).toBeGreaterThan(0);
  expect(data[0]).toHaveProperty('id');
});