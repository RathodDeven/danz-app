# DANZ NOW Database Migration Instructions

## Overview
This migration adds missing tables and features to support the complete DANZ NOW mobile app functionality.

## Current Database Status
✅ **Existing Tables:**
- profiles
- wallets  
- events
- notifications
- referrals
- posts

❌ **Missing Tables to Add:**
- transactions (for DANZ token tracking)
- user_settings (for app preferences)
- event_participants
- post_likes
- post_comments
- challenges
- challenge_participants
- subscription_tiers
- user_subscriptions

## Migration Files

### 1. `safe-migration.sql` (RECOMMENDED)
- **Purpose**: Adds only missing tables and features
- **Safety**: Uses CREATE TABLE IF NOT EXISTS
- **Risk**: None - preserves all existing data
- **Features Added**:
  - Event management system
  - User preferences
  - Social features (likes, comments)
  - Challenges system
  - Subscription management
  - Referral tracking improvements

## How to Run the Migration

### Option 1: Supabase Dashboard (RECOMMENDED)
1. Go to your Supabase dashboard: https://eoajujwpdkfuicnoxetk.supabase.co
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the entire contents of `safe-migration.sql`
5. Paste into the query editor
6. Click **Run** (or press Ctrl+Enter)
7. Check for success message at the bottom

### Option 2: Supabase CLI
```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Run migration
supabase db push --db-url "postgresql://postgres:[YOUR-PASSWORD]@db.eoajujwpdkfuicnoxetk.supabase.co:5432/postgres"
```

### Option 3: Direct PostgreSQL Connection
```bash
# Using psql
psql "postgresql://postgres:[YOUR-PASSWORD]@db.eoajujwpdkfuicnoxetk.supabase.co:5432/postgres" -f safe-migration.sql
```

## Post-Migration Verification

After running the migration, verify the following:

### 1. Check New Tables
Run this query in SQL Editor:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

You should see all these tables:
- achievements ✅
- challenge_participants ✅
- challenges ✅
- dance_bonds ✅
- dance_sessions ✅
- event_participants ✅
- events ✅
- notifications ✅
- post_comments ✅
- post_likes ✅
- posts ✅
- profiles ✅
- referrals ✅
- subscription_tiers ✅
- transactions ✅
- user_achievements ✅
- user_settings ✅
- user_subscriptions ✅
- wallets ✅

### 2. Test User Creation
When a new user signs up, these should be automatically created:
- Profile entry
- Wallet with 100 DANZ welcome bonus
- User settings with defaults
- Welcome notification
- Welcome transaction

### 3. Test in App
1. Restart the mobile app
2. Try creating a new account
3. Check if referral system works
4. Test event creation/joining
5. Test social features (posts, likes, comments)

## Troubleshooting

### If Migration Fails
1. Check error message in Supabase SQL Editor
2. Common issues:
   - **Permission denied**: Make sure you're using the correct database URL
   - **Table already exists**: This is OK - the migration is idempotent
   - **Foreign key violation**: May need to add tables in different order

### If App Still Has Errors
1. Check that all RLS policies are enabled:
```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

2. Verify user has proper permissions:
```sql
SELECT * FROM pg_roles WHERE rolname = 'authenticated';
```

3. Check Supabase logs in dashboard under **Logs** → **Database**

## Rollback Plan

If you need to rollback (unlikely):
```sql
-- This would remove only the newly added tables
-- WARNING: This will delete data in these tables
DROP TABLE IF EXISTS event_participants CASCADE;
DROP TABLE IF EXISTS post_likes CASCADE;
DROP TABLE IF EXISTS post_comments CASCADE;
DROP TABLE IF EXISTS challenges CASCADE;
DROP TABLE IF EXISTS challenge_participants CASCADE;
DROP TABLE IF EXISTS user_settings CASCADE;
DROP TABLE IF EXISTS subscription_tiers CASCADE;
DROP TABLE IF EXISTS user_subscriptions CASCADE;
```

## Support

If you encounter issues:
1. Check Supabase status: https://status.supabase.com/
2. Review Supabase logs in dashboard
3. Test connection with: `node run-migration.js`
4. Verify environment variables in `.env`

## Next Steps After Migration

1. ✅ Run the migration in Supabase SQL Editor
2. ✅ Verify all tables are created
3. ✅ Test user registration in the app
4. ✅ Test referral system with username-based links
5. ✅ Test event creation and participation
6. ✅ Test social features (create post, like, comment)
7. ✅ Verify notifications are working
8. ✅ Check user settings page

## Notes

- The migration is **safe** and **idempotent** - you can run it multiple times
- No existing data will be lost
- All new tables include proper indexes for performance
- RLS (Row Level Security) policies are configured for security
- Triggers are set up for automatic updates (participant counts, like counts, etc.)