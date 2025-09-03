const { authSchemas } = require('../../validation/auth.schemas');

describe('Auth Schemas Validation', () => {
  describe('register schema', () => {
    const validRegisterData = {
      email: 'test@example.com',
      password: 'TestPassword123',
      firstName: 'John',
      lastName: 'Doe',
      gdprConsent: true
    };

    it('should validate valid registration data', async () => {
      const result = await authSchemas.register.parseAsync(validRegisterData);
      expect(result).toEqual({
        ...validRegisterData,
        role: 'user', // default value
        languagePreference: 'en' // default value
      });
    });

    it('should reject invalid email format', async () => {
      const invalidData = { ...validRegisterData, email: 'invalid-email' };
      
      await expect(authSchemas.register.parseAsync(invalidData))
        .rejects.toThrow('Invalid email format');
    });

    it('should reject weak password', async () => {
      const invalidData = { ...validRegisterData, password: 'weak' };
      
      await expect(authSchemas.register.parseAsync(invalidData))
        .rejects.toThrow('Password must be at least 8 characters long');
    });

    it('should reject password without uppercase letter', async () => {
      const invalidData = { ...validRegisterData, password: 'testpassword123' };
      
      await expect(authSchemas.register.parseAsync(invalidData))
        .rejects.toThrow('Password must contain at least one lowercase letter, one uppercase letter, and one number');
    });

    it('should reject password without number', async () => {
      const invalidData = { ...validRegisterData, password: 'TestPassword' };
      
      await expect(authSchemas.register.parseAsync(invalidData))
        .rejects.toThrow('Password must contain at least one lowercase letter, one uppercase letter, and one number');
    });

    it('should reject empty first name', async () => {
      const invalidData = { ...validRegisterData, firstName: '' };
      
      await expect(authSchemas.register.parseAsync(invalidData))
        .rejects.toThrow('This field is required');
    });

    it('should reject invalid first name with numbers', async () => {
      const invalidData = { ...validRegisterData, firstName: 'John123' };
      
      await expect(authSchemas.register.parseAsync(invalidData))
        .rejects.toThrow('Name can only contain letters, spaces, hyphens, and apostrophes');
    });

    it('should reject false GDPR consent', async () => {
      const invalidData = { ...validRegisterData, gdprConsent: false };
      
      await expect(authSchemas.register.parseAsync(invalidData))
        .rejects.toThrow('GDPR consent is required');
    });

    it('should accept valid role when provided', async () => {
      const dataWithRole = { ...validRegisterData, role: 'org_admin' };
      
      const result = await authSchemas.register.parseAsync(dataWithRole);
      expect(result.role).toBe('org_admin');
    });

    it('should reject invalid role', async () => {
      const invalidData = { ...validRegisterData, role: 'invalid_role' };
      
      await expect(authSchemas.register.parseAsync(invalidData))
        .rejects.toThrow('Invalid user role');
    });
  });

  describe('login schema', () => {
    const validLoginData = {
      email: 'test@example.com',
      password: 'password123'
    };

    it('should validate valid login data', async () => {
      const result = await authSchemas.login.parseAsync(validLoginData);
      expect(result).toEqual(validLoginData);
    });

    it('should validate login data with rememberMe', async () => {
      const dataWithRememberMe = { ...validLoginData, rememberMe: true };
      
      const result = await authSchemas.login.parseAsync(dataWithRememberMe);
      expect(result.rememberMe).toBe(true);
    });

    it('should reject invalid email', async () => {
      const invalidData = { ...validLoginData, email: 'invalid-email' };
      
      await expect(authSchemas.login.parseAsync(invalidData))
        .rejects.toThrow('Invalid email format');
    });

    it('should reject empty password', async () => {
      const invalidData = { ...validLoginData, password: '' };
      
      await expect(authSchemas.login.parseAsync(invalidData))
        .rejects.toThrow('Password is required');
    });

    it('should normalize email to lowercase', async () => {
      const dataWithUppercaseEmail = { 
        ...validLoginData, 
        email: 'TEST@EXAMPLE.COM' 
      };
      
      const result = await authSchemas.login.parseAsync(dataWithUppercaseEmail);
      expect(result.email).toBe('test@example.com');
    });
  });

  describe('changePassword schema', () => {
    const validChangePasswordData = {
      currentPassword: 'OldPassword123',
      newPassword: 'NewPassword123',
      confirmNewPassword: 'NewPassword123'
    };

    it('should validate valid change password data', async () => {
      const result = await authSchemas.changePassword.parseAsync(validChangePasswordData);
      expect(result).toEqual(validChangePasswordData);
    });

    it('should reject when new passwords do not match', async () => {
      const invalidData = {
        ...validChangePasswordData,
        confirmNewPassword: 'DifferentPassword123'
      };
      
      await expect(authSchemas.changePassword.parseAsync(invalidData))
        .rejects.toThrow('New passwords do not match');
    });

    it('should reject when new password is same as current', async () => {
      const invalidData = {
        currentPassword: 'SamePassword123',
        newPassword: 'SamePassword123',
        confirmNewPassword: 'SamePassword123'
      };
      
      await expect(authSchemas.changePassword.parseAsync(invalidData))
        .rejects.toThrow('New password must be different from current password');
    });

    it('should reject weak new password', async () => {
      const invalidData = {
        ...validChangePasswordData,
        newPassword: 'weak',
        confirmNewPassword: 'weak'
      };
      
      await expect(authSchemas.changePassword.parseAsync(invalidData))
        .rejects.toThrow('Password must be at least 8 characters long');
    });
  });

  describe('refreshToken schema', () => {
    it('should validate valid refresh token', async () => {
      const validData = { refreshToken: 'valid.refresh.token' };
      
      const result = await authSchemas.refreshToken.parseAsync(validData);
      expect(result).toEqual(validData);
    });

    it('should reject empty refresh token', async () => {
      const invalidData = { refreshToken: '' };
      
      await expect(authSchemas.refreshToken.parseAsync(invalidData))
        .rejects.toThrow('Refresh token is required');
    });

    it('should reject missing refresh token', async () => {
      const invalidData = {};
      
      await expect(authSchemas.refreshToken.parseAsync(invalidData))
        .rejects.toThrow();
    });
  });

  describe('updateProfile schema', () => {
    const validProfileData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      languagePreference: 'en',
      timezone: 'America/New_York'
    };

    it('should validate valid profile data', async () => {
      const result = await authSchemas.updateProfile.parseAsync(validProfileData);
      expect(result).toEqual(validProfileData);
    });

    it('should allow partial updates', async () => {
      const partialData = { firstName: 'Jane' };
      
      const result = await authSchemas.updateProfile.parseAsync(partialData);
      expect(result).toEqual(partialData);
    });

    it('should reject invalid email format', async () => {
      const invalidData = { ...validProfileData, email: 'invalid-email' };
      
      await expect(authSchemas.updateProfile.parseAsync(invalidData))
        .rejects.toThrow('Invalid email format');
    });

    it('should reject invalid timezone', async () => {
      const invalidData = { ...validProfileData, timezone: 'Invalid/Timezone' };
      
      await expect(authSchemas.updateProfile.parseAsync(invalidData))
        .rejects.toThrow();
    });

    it('should validate notifications object', async () => {
      const dataWithNotifications = {
        ...validProfileData,
        notifications: {
          email: true,
          marketing: false,
          security: true
        }
      };
      
      const result = await authSchemas.updateProfile.parseAsync(dataWithNotifications);
      expect(result.notifications).toEqual({
        email: true,
        marketing: false,
        security: true
      });
    });
  });
});