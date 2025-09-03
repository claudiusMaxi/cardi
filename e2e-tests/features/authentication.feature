Feature: User Authentication
  As a user
  I want to register, login, and manage my account
  So that I can access the Cardi platform securely

  Background:
    Given the application is running
    And I am on the homepage

  @auth @smoke
  Scenario: User Registration
    When I navigate to the registration page
    And I fill in the registration form with valid details:
      | firstName | John               |
      | lastName  | Doe                |
      | email     | john.doe@test.com  |
      | password  | TestPassword123    |
      | company   | Test Company Inc   |
    And I submit the registration form
    Then I should see a success message
    And I should be redirected to the dashboard
    And I should see my profile information

  @auth @smoke
  Scenario: User Login with Valid Credentials
    Given I have a registered account with email "john.doe@test.com" and password "TestPassword123"
    When I navigate to the login page
    And I fill in the login form:
      | email    | john.doe@test.com |
      | password | TestPassword123   |
    And I submit the login form
    Then I should be redirected to the dashboard
    And I should see the dashboard welcome message

  @auth @negative
  Scenario: Login with Invalid Credentials
    When I navigate to the login page
    And I fill in the login form:
      | email    | invalid@test.com |
      | password | wrongpassword    |
    And I submit the login form
    Then I should see an error message "Invalid credentials"
    And I should remain on the login page

  @auth @validation
  Scenario: Registration with Invalid Email
    When I navigate to the registration page
    And I fill in the registration form:
      | firstName | John               |
      | lastName  | Doe                |
      | email     | invalid-email      |
      | password  | TestPassword123    |
      | company   | Test Company Inc   |
    And I submit the registration form
    Then I should see a validation error for email field
    And the form should not be submitted

  @auth @validation
  Scenario: Registration with Weak Password
    When I navigate to the registration page
    And I fill in the registration form:
      | firstName | John               |
      | lastName  | Doe                |
      | email     | john.weak@test.com |
      | password  | 123                |
      | company   | Test Company Inc   |
    And I submit the registration form
    Then I should see a validation error for password field
    And the form should not be submitted

  @auth @security
  Scenario: Logout
    Given I am logged in as "john.doe@test.com"
    When I click the logout button
    Then I should be redirected to the homepage
    And I should not be able to access protected pages