# DANZ NOW Database Analysis

## Current Database Status

### Existing Tables (from supabase-schema.sql)
These tables are currently in the database:

1. **profiles** - User profiles with basic info
   - Missing: username field (needed for referral system)
   - Has: email, name, avatar_url, bio, city, dance_styles, level, xp, role

2. **wallets** - DANZ token management
   - Has: balance, earnings tracking, streak management
   - Good structure for token economy

3. **transactions** - Transaction history
   - Has: type, amount, description, status, metadata
   - Ready for use

4. **dance_sessions** - Activity tracking
   - Has: duration, calories, danz_earned, movement metrics
   - Ready for use

5. **achievements** - Achievement definitions
   - Has: title, description, icon, category
   - Ready for use

6. **user_achievements** - User's earned achievements
   - Junction table linking users to achievements
   - Ready for use

7. **dance_bonds** - Social connections
   - Has: partner relationships, bond levels
   - Ready for use

### Missing Tables (from 001_initial_schema.sql)
These tables are defined in the migration but NOT in current database:

1. **events** ✅ - Critical for app functionality
   - Event creation and management
   - Facilitator assignments
   - Participant tracking
   - Pricing in USD and DANZ

2. **event_participants** ✅ - Critical
   - Event registration tracking
   - Payment methods
   - Check-in functionality

3. **feed_posts** (partially exists as 'posts') ✅
   - Social feed functionality
   - Media attachments
   - Engagement metrics

4. **post_likes** ✅ - Social engagement
5. **post_comments** ✅ - Social engagement
6. **notifications** ✅ - User notifications
7. **challenges** ✅ - Dance challenges
8. **challenge_participants** ✅ - Challenge participation
9. **referrals** ✅ - Referral system
10. **user_settings** ✅ - User preferences

### Tables Mentioned in MIGRATION_TO_RUN.sql
Additional tables that may be needed:

1. **activities** - Movement tracking (similar to dance_sessions)
2. **rewards** - Reward definitions (mentioned in RLS policies)
3. **posts** - Exists but needs enhancement with engagement metrics

## Migration Strategy

### Phase 1: Critical Tables (Immediate)
These are essential for core app functionality:

1. **events** - Core feature
2. **event_participants** - Core feature
3. **notifications** - User engagement
4. **user_settings** - App settings
5. **referrals** - Already implemented in app

### Phase 2: Social Features
1. **feed_posts** (enhance existing posts table)
2. **post_likes**
3. **post_comments**

### Phase 3: Gamification
1. **challenges**
2. **challenge_participants**

### Phase 4: Enhancements
1. Add missing columns to existing tables
2. Create proper triggers and functions
3. Ensure RLS policies are comprehensive

## Database Configuration

**Supabase Project**: 
- URL: https://eoajujwpdkfuicnoxetk.supabase.co
- Project appears to be active and configured

## Recommended Actions

1. **Immediate**: Run a safe migration that adds only missing tables
2. **Use CREATE TABLE IF NOT EXISTS** to avoid conflicts
3. **Add missing columns** to existing tables safely
4. **Preserve all existing data**
5. **Test in staging first** if possible

## Next Steps

1. Create a safe migration script that:
   - Adds only missing tables
   - Enhances existing tables without breaking them
   - Uses IF NOT EXISTS clauses
   - Includes proper RLS policies
   - Creates necessary triggers

2. The migration should be idempotent (safe to run multiple times)

3. Focus on tables needed for current app features:
   - Events system
   - Notifications
   - User settings
   - Referral tracking
   - Social feed enhancements