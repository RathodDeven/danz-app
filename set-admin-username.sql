-- Set username for admin user
UPDATE profiles 
SET username = 'admin'
WHERE email = 'admin@danz.now';

-- Verify the update
SELECT email, username, name 
FROM profiles 
WHERE email = 'admin@danz.now';