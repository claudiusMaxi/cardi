module.exports = {
  default: {
    // Paths to feature files
    paths: ['features/*.feature'],
    
    // Step definitions
    require: [
      'step-definitions/**/*.js',
      'support/**/*.js'
    ],
    
    // Format options
    format: [
      'progress-bar',
      'json:reports/cucumber_report.json',
      'html:reports/cucumber_report.html'
    ],
    
    // Parallel execution
    parallel: 2,
    
    // Timeout for step definitions (in milliseconds)
    timeout: 60000,
    
    // Tags
    tags: '@api and not @skip',
    
    // World parameters
    worldParameters: {
      baseUrl: process.env.BASE_URL || 'http://localhost:3000',
      apiUrl: process.env.API_URL || 'http://localhost:3001',
      headless: process.env.HEADLESS !== 'false',
      slowMo: parseInt(process.env.SLOW_MO) || 0,
      timeout: parseInt(process.env.TIMEOUT) || 30000
    }
  }
};