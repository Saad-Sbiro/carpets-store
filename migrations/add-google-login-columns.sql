-- Add Google Login support to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(100) NULL AFTER password;
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_picture VARCHAR(255) NULL AFTER google_id;

-- Ensure username is not required or can be derived
-- (Handled in PHP code by deriving from email if missing)
