Feature: API-Only Backend Validation
  As a test suite
  I want to validate the backend API endpoints
  So that I can ensure the backend functionality works correctly

  Background:
    Given the backend API is accessible

  @api @backend @smoke
  Scenario: API Health Check
    When I make a GET request to "/health"
    Then the response status should be 200
    And the response should contain "status"
    And the response status field should be "healthy"

  @api @backend @auth
  Scenario: User Registration via API
    Given I have test user data:
      | firstName | John               |
      | lastName  | Doe                |
      | email     | test.api@test.com  |
      | password  | TestPassword123    |
      | company   | Test Company API   |
    When I make a POST request to "/auth/register" with the user data
    Then the response status should be 201
    And the response should contain "user"
    And the response should contain "accessToken"

  @api @backend @auth
  Scenario: User Login via API
    Given I have a registered user with email "test.api@test.com"
    When I make a POST request to "/auth/login" with:
      | email    | test.api@test.com |
      | password | TestPassword123   |
    Then the response status should be 200
    And the response should contain "accessToken"
    And the response should contain "refreshToken"
    And I should store the access token for further requests

  @api @backend @auth @validation
  Scenario: Registration with Invalid Data
    When I make a POST request to "/auth/register" with:
      | firstName |                    |
      | lastName  | Doe                |
      | email     | invalid-email      |
      | password  | 123                |
      | company   | Test Company       |
    Then the response status should be 400
    And the response should contain validation errors

  @api @backend @cards
  Scenario: Create Business Card via API
    Given I am authenticated via API
    When I make a POST request to "/cards" with:
      | title        | API Test Card      |
      | templateId   | 1                  |
      | data         | {"name": "John"}   |
      | isPublic     | true               |
    Then the response status should be 201
    And the response should contain "id"
    And the response should contain "title"

  @api @backend @cards
  Scenario: Get User Cards via API
    Given I am authenticated via API
    And I have created a card via API
    When I make a GET request to "/cards"
    Then the response status should be 200
    And the response should be an array
    And the response should contain at least one card