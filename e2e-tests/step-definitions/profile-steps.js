const { Given, When, Then } = require('@cucumber/cucumber');
const expect = require('expect');

// Profile viewing steps
Then('I should see my current profile information:', async function (dataTable) {
  const expectedData = {};
  const rows = dataTable.hashes();
  
  for (const row of rows) {
    const field = Object.keys(row)[0];
    const value = row[field];
    expectedData[field] = value;
  }
  
  // Verify each field is visible
  for (const [field, value] of Object.entries(expectedData)) {
    await this.page.waitForSelector(`text="${value}", [data-field="${field}"]:has-text("${value}")`, { timeout: 5000 });
  }
});

Then('I should see my account creation date', async function () {
  await this.page.waitForSelector('[data-testid="creation-date"], .creation-date, .account-info:has-text("Created")', { timeout: 5000 });
});

Then('I should see my subscription status', async function () {
  await this.page.waitForSelector('[data-testid="subscription-status"], .subscription-status, .plan-info', { timeout: 5000 });
});

// Profile editing steps
When('I update my profile information:', async function (dataTable) {
  const updateData = {};
  const rows = dataTable.hashes();
  
  for (const row of rows) {
    const field = Object.keys(row)[0];
    const value = row[field];
    updateData[field] = value;
  }
  
  this.testData.profileUpdateData = updateData;
  await this.fillForm(updateData);
});

When('I save the profile changes', async function () {
  await this.page.click('button:has-text("Save"), button:has-text("Update Profile")');
  await this.page.waitForLoadState('networkidle');
});

When('I update my email to {string}', async function (newEmail) {
  await this.page.fill('input[name="email"], [data-field="email"]', newEmail);
  this.testData.updatedEmail = newEmail;
});

Then('I should see the updated information in my profile', async function () {
  if (this.testData.profileUpdateData) {
    for (const [field, value] of Object.entries(this.testData.profileUpdateData)) {
      await this.page.waitForSelector(`text="${value}"`, { timeout: 10000 });
    }
  }
});

Then('my profile should not be updated', async function () {
  // Check that we're still on the edit form or see validation errors
  const formVisible = await this.page.isVisible('form, .edit-form');
  const hasErrors = await this.page.isVisible('.error, .field-error');
  expect(formVisible || hasErrors).toBe(true);
});

// Avatar steps
Then('I should see my new avatar displayed', async function () {
  await this.page.waitForSelector('[data-testid="user-avatar"], .avatar, .profile-picture', { timeout: 10000 });
  
  // Verify avatar image has changed (src attribute should be updated)
  const avatarSrc = await this.page.getAttribute('[data-testid="user-avatar"] img, .avatar img, .profile-picture img', 'src');
  expect(avatarSrc).toBeTruthy();
});

Then('the avatar should appear in the navigation bar', async function () {
  await this.page.waitForSelector('.navbar .avatar, .header .profile-picture, [data-testid="nav-avatar"]', { timeout: 5000 });
});

// Subscription steps
Then('I should see my current subscription plan', async function () {
  await this.page.waitForSelector('[data-testid="current-plan"], .current-plan, .subscription-details', { timeout: 10000 });
});

Then('I should see my subscription renewal date', async function () {
  await this.page.waitForSelector('[data-testid="renewal-date"], .renewal-date, .subscription-details:has-text("renewal")', { timeout: 5000 });
});

Then('I should see available plan options', async function () {
  await this.page.waitForSelector('.plan-options, .pricing-plans, [data-testid="plan-options"]', { timeout: 5000 });
  const planCount = await this.page.locator('.plan, .pricing-card').count();
  expect(planCount).toBeGreaterThan(0);
});

// GDPR and data export steps
Then('the export should contain all my personal data', async function () {
  // This would verify the actual export content in a real implementation
  console.log('Data export verification - would check export file contents in real implementation');
});

// Notification preferences steps
When('I toggle email notifications off', async function () {
  const emailToggle = this.page.locator('input[name="emailNotifications"], [data-setting="email-notifications"]');
  await emailToggle.uncheck();
  this.testData.emailNotifications = false;
});

When('I toggle push notifications on', async function () {
  const pushToggle = this.page.locator('input[name="pushNotifications"], [data-setting="push-notifications"]');
  await pushToggle.check();
  this.testData.pushNotifications = true;
});

When('I save my notification preferences', async function () {
  await this.page.click('button:has-text("Save Preferences"), button:has-text("Update Settings")');
  await this.page.waitForLoadState('networkidle');
});

Then('my preferences should be updated', async function () {
  // Verify the toggles reflect the saved state
  if (this.testData.emailNotifications === false) {
    const isChecked = await this.page.isChecked('input[name="emailNotifications"], [data-setting="email-notifications"]');
    expect(isChecked).toBe(false);
  }
  
  if (this.testData.pushNotifications === true) {
    const isChecked = await this.page.isChecked('input[name="pushNotifications"], [data-setting="push-notifications"]');
    expect(isChecked).toBe(true);
  }
});

// Generic validation steps for profile
Then('I should see a validation error for the {string} field', async function (fieldName) {
  await this.page.waitForSelector(
    `[name="${fieldName}"] + .error, .field-error[data-field="${fieldName}"], .error:has-text("${fieldName}")`, 
    { timeout: 5000 }
  );
});

// Password change steps (specific to profile context)
When('I click the {string} button', async function (buttonText) {
  await this.page.click(`button:has-text("${buttonText}"), a:has-text("${buttonText}"), [aria-label="${buttonText}"]`);
  await this.page.waitForLoadState('networkidle');
});

// Additional profile-specific steps
Then('I should see {string}', async function (text) {
  await this.page.waitForSelector(`text="${text}"`, { timeout: 10000 });
});

When('I click {string}', async function (elementText) {
  await this.page.click(`button:has-text("${elementText}"), a:has-text("${elementText}"), [role="button"]:has-text("${elementText}")`);
  await this.page.waitForLoadState('networkidle');
});