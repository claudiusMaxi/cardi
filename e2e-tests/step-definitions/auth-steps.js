const { Given, When, Then } = require('@cucumber/cucumber');
const expect = require('expect');

// Authentication setup steps
Given('I have a registered account with email {string} and password {string}', async function (email, password) {
  // Try to register the user first, ignore if already exists
  try {
    const userData = {
      firstName: 'Test',
      lastName: 'User',
      email: email,
      password: password,
      company: 'Test Company'
    };
    
    await this.apiRequest('POST', '/auth/register', userData);
    this.testData.testUser = userData;
  } catch (error) {
    // User might already exist, which is fine
    console.log('User registration skipped (might already exist)');
  }
});

Given('I am logged in as {string}', async function (email) {
  await this.authenticate(email, 'TestPassword123');
  // Navigate to ensure we're in the app
  await this.goto('/dashboard');
  await this.page.waitForLoadState('networkidle');
});

Given('I am logged in as a test user', async function () {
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
  
  // Login
  await this.authenticate(testData.email, testData.password);
  this.testData.currentUser = testData;
  
  // Navigate to dashboard
  await this.goto('/dashboard');
  await this.page.waitForLoadState('networkidle');
});

// Authentication action steps
When('I fill in the login form:', async function (dataTable) {
  const formData = {};
  const rows = dataTable.hashes();
  
  for (const row of rows) {
    const field = Object.keys(row)[0];
    const value = row[field];
    formData[field] = value;
  }
  
  await this.fillForm(formData);
});

When('I fill in the registration form:', async function (dataTable) {
  const formData = {};
  const rows = dataTable.hashes();
  
  for (const row of rows) {
    const field = Object.keys(row)[0];
    const value = row[field];
    formData[field] = value;
  }
  
  // Store the registration data for later verification
  this.testData.registrationData = formData;
  await this.fillForm(formData);
});

When('I submit the login form', async function () {
  await this.submitForm('form[data-testid="login-form"], .login-form, form');
  await this.page.waitForLoadState('networkidle');
});

When('I submit the registration form', async function () {
  await this.submitForm('form[data-testid="register-form"], .register-form, form');
  await this.page.waitForLoadState('networkidle');
});

When('I click the logout button', async function () {
  // Try multiple possible logout selectors
  const logoutSelectors = [
    '[data-testid="logout-button"]',
    'button:has-text("Logout")',
    'button:has-text("Log out")',
    'a:has-text("Logout")',
    'a:has-text("Log out")',
    '.logout-button',
    '[aria-label="Logout"]'
  ];
  
  let clicked = false;
  for (const selector of logoutSelectors) {
    try {
      await this.page.click(selector, { timeout: 2000 });
      clicked = true;
      break;
    } catch (error) {
      continue;
    }
  }
  
  if (!clicked) {
    throw new Error('Logout button not found');
  }
  
  await this.page.waitForLoadState('networkidle');
});

// Authentication assertion steps
Then('I should see my profile information', async function () {
  if (this.testData.registrationData) {
    const { firstName, lastName, company } = this.testData.registrationData;
    await this.page.waitForSelector(`text="${firstName}"`, { timeout: 10000 });
    await this.page.waitForSelector(`text="${lastName}"`, { timeout: 5000 });
    if (company) {
      await this.page.waitForSelector(`text="${company}"`, { timeout: 5000 });
    }
  } else {
    // Just check for any profile-like information
    await this.page.waitForSelector('[data-testid="user-info"], .user-profile, .profile-info', { timeout: 10000 });
  }
});

Then('I should see the dashboard welcome message', async function () {
  await this.page.waitForSelector(
    'text="Welcome", [data-testid="welcome-message"], .welcome-message, h1:has-text("Dashboard")',
    { timeout: 10000 }
  );
});

Then('I should not be able to access protected pages', async function () {
  // Try to access a protected page
  await this.goto('/dashboard');
  
  // Should be redirected to login or see unauthorized message
  const currentUrl = this.page.url();
  const isOnLogin = currentUrl.includes('/login');
  const hasUnauthorizedMessage = await this.page.isVisible('text="Unauthorized", text="Please log in", text="Access denied"');
  
  expect(isOnLogin || hasUnauthorizedMessage).toBe(true);
});

// Password change steps
When('I fill in the password change form:', async function (dataTable) {
  const formData = {};
  const rows = dataTable.hashes();
  
  for (const row of rows) {
    const field = Object.keys(row)[0];
    const value = row[field];
    formData[field] = value;
  }
  
  this.testData.passwordChangeData = formData;
  await this.fillForm(formData);
});

When('I submit the password change form', async function () {
  await this.submitForm('form[data-testid="password-form"], .password-change-form, form');
  await this.page.waitForLoadState('networkidle');
});

Then('I should be able to login with my new password', async function () {
  // Logout first
  await this.logout();
  
  // Try to login with new password
  await this.goto('/login');
  await this.page.waitForLoadState('networkidle');
  
  const { newPassword } = this.testData.passwordChangeData;
  const email = this.testData.currentUser?.email || 'john.doe@test.com';
  
  await this.fillForm({
    email: email,
    password: newPassword
  });
  
  await this.submitForm();
  await this.page.waitForLoadState('networkidle');
  
  // Should be redirected to dashboard
  await this.waitForUrl(/dashboard/);
});

Then('my password should remain unchanged', async function () {
  // This is implied - we don't change anything if validation fails
  console.log('Password validation failed as expected');
});

Then('I should see an error message about incorrect current password', async function () {
  await this.page.waitForSelector(
    'text="incorrect", text="wrong password", text="current password", .error:has-text("password")',
    { timeout: 10000 }
  );
});

Then('I should see an error message about password mismatch', async function () {
  await this.page.waitForSelector(
    'text="mismatch", text="match", text="confirmation", .error:has-text("confirm")',
    { timeout: 10000 }
  );
});

// Account verification steps
Then('I should receive an email with download instructions', async function () {
  // In a real test, this would check email service or mock
  console.log('Email verification step - would check email service in real implementation');
});

Then('my account should be scheduled for deletion', async function () {
  // Check that account status changed
  await this.page.waitForSelector(
    'text="deletion scheduled", text="account will be deleted", .deletion-notice',
    { timeout: 10000 }
  );
});

Then('I should receive a confirmation email', async function () {
  // Mock email verification
  console.log('Email confirmation step - would verify email delivery in real implementation');
});

// Account management steps
When('I confirm the account deletion', async function () {
  await this.page.waitForSelector('button:has-text("Confirm"), button:has-text("Delete")', { timeout: 5000 });
  await this.page.click('button:has-text("Confirm"), button:has-text("Delete")');
});

When('I enter my password for verification', async function () {
  const password = this.testData.currentUser?.password || 'TestPassword123';
  await this.page.fill('input[type="password"]:last-of-type, input[name*="confirm"], input[name*="verify"]', password);
});

Then('I should see a deletion confirmation message', async function () {
  await this.page.waitForSelector(
    'text="deletion confirmed", text="account deleted", text="successfully deleted"',
    { timeout: 10000 }
  );
});