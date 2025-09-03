Feature: Business Card Management
  As a logged-in user
  I want to create, manage, and share my business cards
  So that I can showcase my professional information

  Background:
    Given the application is running
    And I am logged in as a test user

  @cards @smoke
  Scenario: Create a New Business Card
    When I navigate to the cards page
    And I click the "Create New Card" button
    And I fill in the card creation form:
      | cardTitle       | Software Engineer Card    |
      | fullName        | John Doe                  |
      | jobTitle        | Senior Software Engineer  |
      | company         | Tech Innovations Inc      |
      | email           | john.doe@techinnovations.com |
      | phone           | +1-555-123-4567          |
      | website         | https://johndoe.dev      |
      | bio             | Passionate full-stack developer with 5+ years experience |
    And I submit the card creation form
    Then I should see the new card in my cards list
    And the card should display all the entered information correctly

  @cards @templates
  Scenario: Create Card from Template
    When I navigate to the cards page
    And I click the "Create from Template" button
    And I select the "Professional" template
    And I customize the template with:
      | fullName        | Jane Smith                |
      | jobTitle        | Product Manager           |
      | company         | StartupXYZ               |
      | email           | jane.smith@startupxyz.com |
    And I submit the card creation form
    Then I should see the new card with template styling
    And the card should have the professional template design

  @cards @sharing
  Scenario: Share Business Card via Link
    Given I have created a business card named "My Professional Card"
    When I navigate to my card details
    And I click the "Share" button
    And I generate a sharing link
    Then I should receive a unique sharing URL
    And when I visit the sharing URL in a new browser session
    Then I should see the business card without needing to log in

  @cards @qr
  Scenario: Generate QR Code for Business Card
    Given I have created a business card named "My Professional Card"
    When I navigate to my card details
    And I click the "Generate QR Code" button
    Then I should see a QR code displayed
    And I should be able to download the QR code image
    And scanning the QR code should redirect to my business card

  @cards @editing
  Scenario: Edit Existing Business Card
    Given I have created a business card named "My Professional Card"
    When I navigate to my card details
    And I click the "Edit" button
    And I update the card information:
      | jobTitle        | Lead Software Engineer    |
      | phone           | +1-555-987-6543          |
    And I save the changes
    Then I should see the updated information on my card
    And the changes should be reflected in the shared card link

  @cards @analytics
  Scenario: View Card Analytics
    Given I have created and shared a business card
    And the card has been viewed by others
    When I navigate to my card analytics
    Then I should see view statistics
    And I should see geographical information of viewers
    And I should see timestamp information of views

  @cards @deletion
  Scenario: Delete Business Card
    Given I have created a business card named "Card to Delete"
    When I navigate to my card details
    And I click the "Delete" button
    And I confirm the deletion
    Then the card should be removed from my cards list
    And the sharing link should no longer be accessible

  @cards @validation
  Scenario: Create Card with Invalid Data
    When I navigate to the cards page
    And I click the "Create New Card" button
    And I fill in the card creation form with invalid data:
      | cardTitle       |                           |
      | email           | invalid-email             |
      | phone           | not-a-phone-number        |
      | website         | not-a-url                 |
    And I submit the card creation form
    Then I should see validation errors for the invalid fields
    And the form should not be submitted

  @cards @search
  Scenario: Search and Filter Business Cards
    Given I have multiple business cards created
    When I navigate to the cards page
    And I search for "Software Engineer"
    Then I should see only cards matching the search term
    When I filter by company "Tech Innovations Inc"
    Then I should see only cards from that company