-- Migration: Add pdf_filename column to user_profiles table
-- Date: 2025-12-07
-- Description: Adds a column to store the user's preferred PDF filename

-- Add the pdf_filename column
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS pdf_filename VARCHAR(255) DEFAULT '';

-- Add a comment to document the column
COMMENT ON COLUMN user_profiles.pdf_filename IS 'User preferred filename for PDF downloads';
