import { authSchemas } from '../../validation/auth.schemas';
import { z } from 'zod';

describe('Frontend Auth Schemas', () => {
  describe('login schema', () => {
    it('should validate valid login data', () => {
      const validData = {
        email: 'test@example.com',
        password: 'password123',
        rememberMe: false
      };

      const result = authSchemas.login.parse(validData);
      expect(result).toEqual(validData);
    });

    it('should normalize email to lowercase', () => {
      const data = {
        email: 'TEST@EXAMPLE.COM',
        password: 'password123'
      };

      const result = authSchemas.login.parse(data);
      expect(result.email).toBe('test@example.com');
    });

    it('should set default rememberMe to false', () => {
      const data = {
        email: 'test@example.com',
        password: 'password123'
      };

      const result = authSchemas.login.parse(data);
      expect(result.rememberMe).toBe(false);
    });

    it('should reject invalid email format', () => {
      const invalidData = {
        email: 'invalid-email',
        password: 'password123'
      };

      expect(() => authSchemas.login.parse(invalidData))
        .toThrow('Please enter a valid email address');
    });

    it('should reject empty password', () => {
      const invalidData = {
        email: 'test@example.com',
        password: ''
      };

      expect(() => authSchemas.login.parse(invalidData))
        .toThrow('Password is required');
    });

    it('should reject missing email', () => {
      const invalidData = {
        password: 'password123'
      };

      expect(() => authSchemas.login.parse(invalidData))
        .toThrow('Email is required');
    });
  });

  describe('register schema', () => {
    const validRegisterData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'test@example.com',
      password: 'TestPassword123',
      confirmPassword: 'TestPassword123',
      gdprConsent: true as const,
      marketingConsent: false,
      languagePreference: 'en' as const
    };

    it('should validate valid registration data', () => {
      const result = authSchemas.register.parse(validRegisterData);
      expect(result).toEqual({
        ...validRegisterData,
        languagePreference: 'en' // default value
      });
    });

    it('should reject when passwords do not match', () => {
      const invalidData = {
        ...validRegisterData,
        confirmPassword: 'DifferentPassword123'
      };

      expect(() => authSchemas.register.parse(invalidData))
        .toThrow('Passwords do not match');
    });

    it('should reject weak password', () => {
      const invalidData = {
        ...validRegisterData,
        password: 'weak',
        confirmPassword: 'weak'
      };

      expect(() => authSchemas.register.parse(invalidData))
        .toThrow('Password must be at least 8 characters long');
    });

    it('should reject password without uppercase', () => {
      const invalidData = {
        ...validRegisterData,
        password: 'testpassword123',
        confirmPassword: 'testpassword123'
      };

      expect(() => authSchemas.register.parse(invalidData))
        .toThrow('Password must contain at least one lowercase letter, one uppercase letter, and one number');
    });

    it('should reject password without number', () => {
      const invalidData = {
        ...validRegisterData,
        password: 'TestPassword',
        confirmPassword: 'TestPassword'
      };

      expect(() => authSchemas.register.parse(invalidData))
        .toThrow('Password must contain at least one lowercase letter, one uppercase letter, and one number');
    });

    it('should reject invalid name with numbers', () => {
      const invalidData = {
        ...validRegisterData,
        firstName: 'John123'
      };

      expect(() => authSchemas.register.parse(invalidData))
        .toThrow('Name can only contain letters, spaces, hyphens, and apostrophes');
    });

    it('should reject false GDPR consent', () => {
      const invalidData = {
        ...validRegisterData,
        gdprConsent: false
      };

      expect(() => authSchemas.register.parse(invalidData))
        .toThrow('You must agree to the privacy policy and terms of service');
    });

    it('should allow optional marketing consent', () => {
      const dataWithoutMarketing = {
        ...validRegisterData,
        marketingConsent: undefined
      };

      const result = authSchemas.register.parse(dataWithoutMarketing);
      expect(result.marketingConsent).toBe(false); // default value
    });

    it('should accept valid language preference', () => {
      const dataWithLanguage = {
        ...validRegisterData,
        languagePreference: 'es' as const
      };

      const result = authSchemas.register.parse(dataWithLanguage);
      expect(result.languagePreference).toBe('es');
    });
  });

  describe('changePassword schema', () => {
    const validChangePasswordData = {
      currentPassword: 'CurrentPassword123',
      newPassword: 'NewPassword123',
      confirmNewPassword: 'NewPassword123'
    };

    it('should validate valid change password data', () => {
      const result = authSchemas.changePassword.parse(validChangePasswordData);
      expect(result).toEqual(validChangePasswordData);
    });

    it('should reject when new passwords do not match', () => {
      const invalidData = {
        ...validChangePasswordData,
        confirmNewPassword: 'DifferentPassword123'
      };

      expect(() => authSchemas.changePassword.parse(invalidData))
        .toThrow('New passwords do not match');
    });

    it('should reject when new password is same as current', () => {
      const invalidData = {
        currentPassword: 'SamePassword123',
        newPassword: 'SamePassword123',
        confirmNewPassword: 'SamePassword123'
      };

      expect(() => authSchemas.changePassword.parse(invalidData))
        .toThrow('New password must be different from current password');
    });

    it('should reject empty current password', () => {
      const invalidData = {
        ...validChangePasswordData,
        currentPassword: ''
      };

      expect(() => authSchemas.changePassword.parse(invalidData))
        .toThrow('Current password is required');
    });
  });

  describe('updateProfile schema', () => {
    const validProfileData = {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      phone: '+1-555-0123',
      jobTitle: 'Software Engineer',
      company: 'Tech Corp',
      bio: 'Passionate developer with 5 years of experience',
      location: 'San Francisco, CA',
      website: 'https://janesmith.dev',
      languagePreference: 'en' as const,
      timezone: 'America/Los_Angeles' as const
    };

    it('should validate valid profile data', () => {
      const result = authSchemas.updateProfile.parse(validProfileData);
      expect(result).toEqual(validProfileData);
    });

    it('should allow partial updates', () => {
      const partialData = {
        firstName: 'Jane',
        email: 'jane@example.com'
      };

      const result = authSchemas.updateProfile.parse(partialData);
      expect(result).toEqual(partialData);
    });

    it('should reject invalid email', () => {
      const invalidData = {
        ...validProfileData,
        email: 'invalid-email'
      };

      expect(() => authSchemas.updateProfile.parse(invalidData))
        .toThrow('Please enter a valid email address');
    });

    it('should reject invalid phone number', () => {
      const invalidData = {
        ...validProfileData,
        phone: 'invalid-phone'
      };

      expect(() => authSchemas.updateProfile.parse(invalidData))
        .toThrow('Please enter a valid phone number');
    });

    it('should allow empty optional fields', () => {
      const dataWithEmptyFields = {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
        phone: '',
        website: '',
        bio: ''
      };

      const result = authSchemas.updateProfile.parse(dataWithEmptyFields);
      expect(result.phone).toBeUndefined();
      expect(result.website).toBeUndefined();
      expect(result.bio).toBeUndefined();
    });

    it('should reject invalid website URL', () => {
      const invalidData = {
        ...validProfileData,
        website: 'not-a-url'
      };

      expect(() => authSchemas.updateProfile.parse(invalidData))
        .toThrow('Please enter a valid URL');
    });
  });

  describe('userFeedback schema', () => {
    const validFeedbackData = {
      rating: 4,
      category: 'user_experience' as const,
      comment: 'Great application, very user-friendly!',
      wouldRecommend: true,
      improvements: 'Maybe add dark mode',
      anonymous: false
    };

    it('should validate valid feedback data', () => {
      const result = authSchemas.userFeedback.parse(validFeedbackData);
      expect(result).toEqual(validFeedbackData);
    });

    it('should reject invalid rating below 1', () => {
      const invalidData = {
        ...validFeedbackData,
        rating: 0
      };

      expect(() => authSchemas.userFeedback.parse(invalidData))
        .toThrow('Rating must be at least 1');
    });

    it('should reject invalid rating above 5', () => {
      const invalidData = {
        ...validFeedbackData,
        rating: 6
      };

      expect(() => authSchemas.userFeedback.parse(invalidData))
        .toThrow('Rating must be at most 5');
    });

    it('should reject non-integer rating', () => {
      const invalidData = {
        ...validFeedbackData,
        rating: 3.5
      };

      expect(() => authSchemas.userFeedback.parse(invalidData))
        .toThrow('Rating must be a whole number');
    });

    it('should allow empty optional comment', () => {
      const dataWithoutComment = {
        ...validFeedbackData,
        comment: '',
        improvements: ''
      };

      const result = authSchemas.userFeedback.parse(dataWithoutComment);
      expect(result.comment).toBeUndefined();
      expect(result.improvements).toBeUndefined();
    });

    it('should reject invalid category', () => {
      const invalidData = {
        ...validFeedbackData,
        category: 'invalid_category'
      };

      expect(() => authSchemas.userFeedback.parse(invalidData))
        .toThrow();
    });
  });

  describe('error handling', () => {
    it('should provide detailed error information', () => {
      const invalidData = {
        email: 'invalid-email',
        password: '',
        firstName: '',
        gdprConsent: false
      };

      try {
        authSchemas.register.parse(invalidData);
        fail('Expected validation to throw');
      } catch (error) {
        if (error instanceof z.ZodError) {
          expect(error.errors).toHaveLength(6); // Multiple validation errors
          
          const emailError = error.errors.find(e => e.path.includes('email'));
          expect(emailError?.message).toContain('Please enter a valid email address');

          const passwordError = error.errors.find(e => e.path.includes('password'));
          expect(passwordError?.message).toContain('Password must be at least 8 characters long');

          const firstNameError = error.errors.find(e => e.path.includes('firstName'));
          expect(firstNameError?.message).toContain('This field is required');

          const gdprError = error.errors.find(e => e.path.includes('gdprConsent'));
          expect(gdprError?.message).toContain('You must agree to the privacy policy');
        } else {
          fail('Expected ZodError');
        }
      }
    });

    it('should handle nested validation errors', () => {
      const invalidData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'TestPassword123',
        confirmPassword: 'DifferentPassword',
        gdprConsent: true,
        notifications: {
          email: 'not-a-boolean' // Invalid type
        }
      };

      try {
        authSchemas.updateProfile.parse(invalidData);
        fail('Expected validation to throw');
      } catch (error) {
        if (error instanceof z.ZodError) {
          // Should have error for nested field
          const notificationError = error.errors.find(e => 
            e.path.includes('notifications')
          );
          expect(notificationError).toBeDefined();
        } else {
          fail('Expected ZodError');
        }
      }
    });
  });
});