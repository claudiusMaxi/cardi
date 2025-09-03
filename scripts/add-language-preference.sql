-- Add language preference column to users table
ALTER TABLE users 
ADD COLUMN language_preference VARCHAR(5) DEFAULT 'en' CHECK (language_preference IN ('en', 'de'));

-- Add index for better query performance
CREATE INDEX idx_users_language_preference ON users(language_preference);

-- Update existing users to have default language preference
UPDATE users SET language_preference = 'en' WHERE language_preference IS NULL;