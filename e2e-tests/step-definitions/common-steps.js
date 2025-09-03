const { Given, When, Then } = require('@cucumber/cucumber');
const expect = require('expect');

// Common application steps
Given('the application is running', async function () {
  // Check if the application is accessible
  try {
    const response = await this.apiClient.get('/health');
    expect(response.status).toBe(200);
  } catch (error) {
    // If health endpoint doesn't exist, try accessing the homepage
    await this.goto('/');
    await this.page.waitForLoadState('networkidle');
  }
});

Given('I am on the homepage', async function () {
  await this.goto('/');
  await this.page.waitForLoadState('networkidle');
});

// Navigation steps
When('I navigate to the {string} page', async function (pageName) {
  const routes = {
    'registration': '/register',
    'login': '/login',
    'cards': '/cards',
    'dashboard': '/dashboard',
    'profile': '/profile'
  };
  
  const route = routes[pageName.toLowerCase()];
  if (!route) {
    throw new Error(`Unknown page: ${pageName}`);
  }
  
  await this.goto(route);
  await this.page.waitForLoadState('networkidle');
});

When('I navigate to my profile page', async function () {
  await this.goto('/profile');
  await this.page.waitForLoadState('networkidle');
});

When('I navigate to my card details', async function () {
  // Assumes we have a card stored in testData
  if (!this.testData.currentCard) {
    throw new Error('No current card found. Create a card first.');
  }
  
  await this.goto(`/cards/${this.testData.currentCard.id}`);
  await this.page.waitForLoadState('networkidle');
});

When('I navigate to my card analytics', async function () {
  if (!this.testData.currentCard) {
    throw new Error('No current card found. Create a card first.');
  }
  
  await this.goto(`/cards/${this.testData.currentCard.id}/analytics`);
  await this.page.waitForLoadState('networkidle');
});

// Form interaction steps
When('I fill in the {string} form:', async function (formType, dataTable) {
  const formData = {};
  const rows = dataTable.hashes();
  
  for (const row of rows) {
    const field = Object.keys(row)[0];
    const value = row[field];
    formData[field] = value;
  }
  
  await this.fillForm(formData);
});

When('I fill in the {string} form with {string}:', async function (formType, validationType, dataTable) {
  // This handles "valid details", "invalid data", etc.
  const formData = {};
  const rows = dataTable.hashes();
  
  for (const row of rows) {
    const field = Object.keys(row)[0];
    const value = row[field];
    formData[field] = value;
  }
  
  // Generate test data if needed
  if (validationType === 'valid details') {
    const testData = this.generateTestData();
    // Override with provided data
    Object.assign(testData, formData);
    await this.fillForm(testData);
    // Store for later use
    this.testData.lastFormData = testData;
  } else {
    await this.fillForm(formData);
  }
});

When('I submit the {string} form', async function (formType) {
  await this.submitForm();
  await this.page.waitForLoadState('networkidle');
});

When('I click the {string} button', async function (buttonText) {
  await this.page.click(`button:has-text("${buttonText}"), a:has-text("${buttonText}"), [role="button"]:has-text("${buttonText}")`);
  await this.page.waitForLoadState('networkidle');
});

When('I click on the {string} tab', async function (tabName) {
  await this.page.click(`[role="tab"]:has-text("${tabName}"), .tab:has-text("${tabName}"), button:has-text("${tabName}")`);
  await this.page.waitForLoadState('networkidle');
});

// Assertion steps
Then('I should see a success message', async function () {
  await this.page.waitForSelector('.success, .alert-success, [role="alert"]:has-text("success")', { timeout: 10000 });
});

Then('I should see an error message {string}', async function (errorMessage) {
  await this.page.waitForSelector(`.error, .alert-error, [role="alert"]:has-text("${errorMessage}")`, { timeout: 10000 });
});

Then('I should see a success confirmation message', async function () {
  await this.page.waitForSelector('.success, .alert-success, [data-testid="success-message"]', { timeout: 10000 });
});

Then('I should be redirected to the {string}', async function (pageName) {
  const routes = {
    'dashboard': '/dashboard',
    'homepage': '/',
    'login page': '/login',
    'cards page': '/cards'
  };
  
  const expectedRoute = routes[pageName.toLowerCase()];
  if (expectedRoute) {
    await this.waitForUrl(new RegExp(expectedRoute));
  } else {
    // For dynamic routes or partial matches
    await this.page.waitForURL(url => url.pathname.includes(pageName.toLowerCase()));
  }
});

Then('I should remain on the {string}', async function (pageName) {
  const currentUrl = this.page.url();
  const routes = {
    'login page': '/login',
    'registration page': '/register'
  };
  
  const expectedRoute = routes[pageName.toLowerCase()];
  expect(currentUrl).toContain(expectedRoute);
});

Then('the form should not be submitted', async function () {
  // Check that we're still on the same page and form is still visible
  const formExists = await this.page.isVisible('form');
  expect(formExists).toBe(true);
});

// Validation steps
Then('I should see a validation error for {string} field', async function (fieldName) {
  await this.page.waitForSelector(`[name="${fieldName}"] + .error, .field-error[data-field="${fieldName}"], .error:has-text("${fieldName}")`, { timeout: 5000 });
});

Then('I should see validation errors for the invalid fields', async function () {
  await this.page.waitForSelector('.error, .field-error, [role="alert"]', { timeout: 5000 });
  const errorCount = await this.page.locator('.error, .field-error, [role="alert"]').count();
  expect(errorCount).toBeGreaterThan(0);
});

// File upload steps
When('I upload a valid image file', async function () {
  // Create a small test image (1x1 PNG)
  const testImageBuffer = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
    0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 0x89, 0x00, 0x00, 0x00,
    0x0B, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9C, 0x62, 0x00, 0x02, 0x00, 0x00,
    0x05, 0x00, 0x01, 0xE2, 0x26, 0x05, 0x9B, 0x00, 0x00, 0x00, 0x00, 0x49,
    0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82
  ]);
  
  await this.page.setInputFiles('input[type="file"]', {
    name: 'test-image.png',
    mimeType: 'image/png',
    buffer: testImageBuffer
  });
});

// Wait and loading steps
Then('I should see a loading indicator', async function () {
  await this.page.waitForSelector('.loading, .spinner, [data-testid="loading"]', { timeout: 5000 });
});

// Debug steps
When('I take a screenshot named {string}', async function (screenshotName) {
  await this.takeScreenshot(screenshotName);
});

// Generic content verification
Then('I should see {string}', async function (text) {
  await this.page.waitForSelector(`text="${text}"`, { timeout: 10000 });
});

Then('I should not see {string}', async function (text) {
  const element = this.page.locator(`text="${text}"`);
  await expect(element).not.toBeVisible();
});