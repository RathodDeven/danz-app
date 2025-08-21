-- Update Usernames for Existing Users
-- This ensures all users have a username for the referral system

-- Update profiles that don't have a username
-- Generate username from email (part before @)
UPDATE profiles 
SET username = SPLIT_PART(email, '@', 1)
WHERE username IS NULL OR username = '';

-- Show updated profiles
DO $$
DECLARE
    updated_count INTEGER;
BEGIN
    -- Count how many were updated
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    
    RAISE NOTICE 'Updated % profile(s) with usernames', updated_count;
    
    -- Show sample of profiles with usernames
    RAISE NOTICE 'Sample profiles with usernames:';
    FOR r IN 
        SELECT email, username 
        FROM profiles 
        LIMIT 5
    LOOP
        RAISE NOTICE '  Email: %, Username: %', r.email, r.username;
    END LOOP;
END $$;