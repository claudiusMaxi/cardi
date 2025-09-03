const { setWorldConstructor, Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium } = require('playwright');
const expect = require('expect');
const axios = require('axios');

// Set default timeout for steps
setDefaultTimeout(60 * 1000);

class CustomWorld {
  constructor({ parameters }) {
    this.parameters = parameters;
    this.browser = null;
    this.context = null;
    this.page = null;
    this.apiClient = null;
    
    // Initialize API client
    this.apiClient = axios.create({
      baseURL: parameters.apiUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    // Store test data
    this.testData = {};
    this.authToken = null;
    this.refreshToken = null;
    
    // Screenshots
    this.screenshots = [];
  }
  
  async init() {
    // Launch browser
    this.browser = await chromium.launch({
      headless: this.parameters.headless,
      slowMo: this.parameters.slowMo,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    // Create browser context
    this.context = await this.browser.newContext({
      viewport: { width: 1280, height: 720 },
      ignoreHTTPSErrors: true,
      acceptDownloads: true
    });
    
    // Create page
    this.page = await this.context.newPage();
    
    // Set default timeout
    this.page.setDefaultTimeout(this.parameters.timeout);
    
    // Add request/response logging if needed
    if (process.env.DEBUG) {
      this.page.on('request', request => {
        console.log(`→ ${request.method()} ${request.url()}`);
      });
      
      this.page.on('response', response => {
        console.log(`← ${response.status()} ${response.url()}`);
      });
    }
  }
  
  async cleanup() {
    // Take screenshot on failure
    if (this.page) {
      try {
        const screenshot = await this.page.screenshot({ fullPage: true });
        this.screenshots.push(screenshot);
      } catch (error) {
        console.warn('Failed to take screenshot:', error.message);
      }
    }
    
    // Close browser resources
    if (this.page) await this.page.close();
    if (this.context) await this.context.close();
    if (this.browser) await this.browser.close();
  }
  
  // Authentication helpers
  async authenticate(email = 'user@example.com', password = 'password123') {
    try {
      const response = await this.apiClient.post('/auth/login', {
        email,
        password
      });
      
      this.authToken = response.data.accessToken;
      this.refreshToken = response.data.refreshToken;
      this.testData.user = response.data.user;
      
      // Set auth header for future API requests
      this.apiClient.defaults.headers.common['Authorization'] = `Bearer ${this.authToken}`;
      
      return response.data;
    } catch (error) {
      console.error('Authentication failed:', error.response?.data || error.message);
      throw error;
    }
  }
  
  async logout() {
    try {
      if (this.refreshToken) {
        await this.apiClient.post('/auth/logout', {
          refreshToken: this.refreshToken
        });
      }
      
      // Clear auth data
      this.authToken = null;
      this.refreshToken = null;
      delete this.apiClient.defaults.headers.common['Authorization'];
      delete this.testData.user;
    } catch (error) {
      console.warn('Logout failed:', error.message);
    }
  }
  
  // Navigation helpers
  async goto(path = '/') {
    const url = path.startsWith('http') ? path : `${this.parameters.baseUrl}${path}`;
    await this.page.goto(url, { waitUntil: 'networkidle' });
  }
  
  // Wait helpers
  async waitForSelector(selector, options = {}) {
    return await this.page.waitForSelector(selector, {
      timeout: this.parameters.timeout,
      ...options
    });
  }
  
  async waitForText(text, options = {}) {
    return await this.page.waitForSelector(`text="${text}"`, {
      timeout: this.parameters.timeout,
      ...options
    });
  }
  
  async waitForUrl(pattern, options = {}) {
    return await this.page.waitForURL(pattern, {
      timeout: this.parameters.timeout,
      ...options
    });
  }
  
  // Form helpers
  async fillForm(formData) {
    for (const [field, value] of Object.entries(formData)) {
      await this.page.fill(`[name="${field}"], #${field}`, value);
    }
  }
  
  async submitForm(selector = 'form') {
    await this.page.click(`${selector} [type="submit"], ${selector} button[type="submit"]`);
  }
  
  // API helpers
  async apiRequest(method, endpoint, data = null) {
    try {
      const config = {
        method: method.toLowerCase(),
        url: endpoint,
        ...(data && { data })
      };
      
      const response = await this.apiClient(config);
      return response.data;
    } catch (error) {
      console.error(`API ${method} ${endpoint} failed:`, error.response?.data || error.message);
      throw error;
    }
  }
  
  // Screenshot helper
  async takeScreenshot(name = 'screenshot') {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `${name}_${timestamp}.png`;
      const path = `screenshots/${filename}`;
      
      await this.page.screenshot({
        path,
        fullPage: true
      });
      
      console.log(`Screenshot saved: ${path}`);
      return path;
    } catch (error) {
      console.warn('Failed to take screenshot:', error.message);
      return null;
    }
  }
  
  // Test data helpers
  generateTestData() {
    const timestamp = Date.now();
    return {
      email: `test${timestamp}@example.com`,
      firstName: 'John',
      lastName: 'Doe',
      password: 'TestPassword123',
      cardTitle: `Test Card ${timestamp}`,
      companyName: `Test Company ${timestamp}`
    };
  }
  
  // Database cleanup helpers
  async cleanupTestData() {
    try {
      // Clean up any test data created during the test
      if (this.testData.user && this.testData.user.id) {
        // Delete test cards
        if (this.testData.cards) {
          for (const card of this.testData.cards) {
            try {
              await this.apiClient.delete(`/cards/${card.id}`);
            } catch (error) {
              console.warn(`Failed to delete card ${card.id}:`, error.message);
            }
          }
        }
        
        // Note: We typically don't delete test users in E2E tests
        // as they might be needed for other tests or debugging
      }
    } catch (error) {
      console.warn('Failed to cleanup test data:', error.message);
    }
  }
}

// Set the custom world constructor
setWorldConstructor(CustomWorld);

// Global hooks
Before(async function () {
  await this.init();
});

After(async function (scenario) {
  // Take screenshot on failure
  if (scenario.result.status === 'FAILED') {
    await this.takeScreenshot(`failed_${scenario.pickle.name.replace(/\s+/g, '_')}`);
  }
  
  // Cleanup test data
  await this.cleanupTestData();
  
  // Logout if authenticated
  await this.logout();
  
  // Close browser
  await this.cleanup();
});

module.exports = { CustomWorld };