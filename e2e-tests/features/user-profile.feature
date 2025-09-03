Feature: User Profile Management
  As a logged-in user
  I want to manage my profile information
  So that I can keep my account details up to date

  Background:
    Given the application is running
    And I am logged in as a test user

  @profile @smoke
  Scenario: View Profile Information
    When I navigate to my profile page
    Then I should see my current profile information:
      | firstName | John              |
      | lastName  | Doe               |
      | email     | john.doe@test.com |
      | company   | Test Company Inc  |
    And I should see my account creation date
    And I should see my subscription status

  @profile @editing
  Scenario: Update Profile Information
    When I navigate to my profile page
    And I click the "Edit Profile" button
    And I update my profile information:
      | firstName | Jonathan          |
      | lastName  | Smith             |
      | company   | Updated Company   |
    And I save the profile changes
    Then I should see the updated information in my profile
    And I should see a success confirmation message

  @profile @password
  Scenario: Change Password
    When I navigate to my profile page
    And I click the "Change Password" button
    And I fill in the password change form:
      | currentPassword | TestPassword123    |
      | newPassword     | NewSecurePass456   |
      | confirmPassword | NewSecurePass456   |
    And I submit the password change form
    Then I should see a success message
    And I should be able to login with my new password

  @profile @password @validation
  Scenario: Change Password with Invalid Current Password
    When I navigate to my profile page
    And I click the "Change Password" button
    And I fill in the password change form:
      | currentPassword | WrongPassword      |
      | newPassword     | NewSecurePass456   |
      | confirmPassword | NewSecurePass456   |
    And I submit the password change form
    Then I should see an error message about incorrect current password
    And my password should remain unchanged

  @profile @password @validation
  Scenario: Change Password with Mismatched Confirmation
    When I navigate to my profile page
    And I click the "Change Password" button
    And I fill in the password change form:
      | currentPassword | TestPassword123    |
      | newPassword     | NewSecurePass456   |
      | confirmPassword | DifferentPass789   |
    And I submit the password change form
    Then I should see an error message about password mismatch
    And the form should not be submitted

  @profile @avatar
  Scenario: Upload Profile Avatar
    When I navigate to my profile page
    And I click the "Change Avatar" button
    And I upload a valid image file
    Then I should see my new avatar displayed
    And the avatar should appear in the navigation bar

  @profile @subscription
  Scenario: View Subscription Details
    When I navigate to my profile page
    And I click on the "Subscription" tab
    Then I should see my current subscription plan
    And I should see my subscription renewal date
    And I should see available plan options

  @profile @api @gdpr
  Scenario: Request Data Export
    When I navigate to my profile page
    And I click on the "Privacy" tab
    And I click the "Export My Data" button
    Then I should see a confirmation message
    And I should receive an email with download instructions
    And the export should contain all my personal data

  @profile @api @gdpr
  Scenario: Request Account Deletion
    When I navigate to my profile page
    And I click on the "Privacy" tab
    And I click the "Delete Account" button
    And I confirm the account deletion
    And I enter my password for verification
    Then I should see a deletion confirmation message
    And my account should be scheduled for deletion
    And I should receive a confirmation email

  @profile @validation
  Scenario: Update Profile with Invalid Email
    When I navigate to my profile page
    And I click the "Edit Profile" button
    And I update my email to "invalid-email-format"
    And I save the profile changes
    Then I should see a validation error for the email field
    And my profile should not be updated

  @profile @notifications
  Scenario: Manage Notification Preferences
    When I navigate to my profile page
    And I click on the "Notifications" tab
    And I toggle email notifications off
    And I toggle push notifications on
    And I save my notification preferences
    Then my preferences should be updated
    And I should see a confirmation message