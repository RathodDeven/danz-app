# 🚀 DANZ Database Setup Instructions

## Quick Setup Guide

### 1️⃣ **Run the Migration**

Go to your Supabase SQL Editor:
```
https://supabase.com/dashboard/project/eoajujwpdkfuicnoxetk/sql
```

1. Click "New Query"
2. Copy and paste the contents of: `supabase/migrations/002_add_missing_tables.sql`
3. Click "Run"

This will:
- ✅ Add all missing tables (profiles, wallets, dance_bonds, etc.)
- ✅ Enhance existing tables with new columns
- ✅ Set up triggers and functions
- ✅ Configure Row Level Security policies
- ✅ Create automatic user onboarding

### 2️⃣ **Create Storage Buckets**

Go to Storage in your Supabase dashboard:
```
https://supabase.com/dashboard/project/eoajujwpdkfuicnoxetk/storage/buckets
```

Create these PUBLIC buckets:
- `avatars` - For user profile pictures
- `event-images` - For event cover images
- `post-media` - For social feed media

### 3️⃣ **Test the Setup**

Run this test script to verify everything works:

```javascript
node checkDatabase.js
```

You should see all tables created and ready!

## 📊 Database Structure

### Your Existing Tables (Enhanced)
- **events** - Added: price_usd, price_danz, current_participants, featured
- **posts** - Added: likes_count, comments_count, shares_count
- **rewards** - Already perfect for token/NFT rewards
- **notifications** - Added: type, read status

### New Tables Added
- **profiles** - User profiles with roles and preferences
- **wallets** - DANZ token balances and tracking
- **event_participants** - Event registrations and attendance
- **dance_bonds** - Social connections between dancers
- **post_likes** & **post_comments** - Social interactions
- **achievements** - Gamification badges and rewards
- **challenges** & **challenge_participants** - Dance challenges
- **transactions** - Complete DANZ token history
- **activities** - Movement and dance tracking
- **user_settings** - User preferences
- **referrals** - Referral system

## 🔥 Features Now Available

### Automatic User Onboarding
When a user signs up, they automatically get:
- Profile created
- Wallet with 100 DANZ welcome bonus
- Default settings
- Welcome notification

### Smart Triggers
- Event participant counts update automatically
- Post likes/comments counts update in real-time
- Timestamps update automatically
- Transaction history tracks all DANZ movements

### Security Features
- Row Level Security (RLS) enabled on all tables
- Users can only edit their own data
- Public read access for events and posts
- Protected wallet and transaction data

## 🧪 Test Data (Optional)

To add sample data for testing:

```sql
-- Insert test events
INSERT INTO events (title, description, type, starts_at, ends_at, venue_name, capacity, price_usd, price_danz, featured)
VALUES 
  ('Ecstatic Dance Venice', 'Free-form movement journey', 'dance', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day' + INTERVAL '2 hours', 'Venice Beach Community Center', 100, 25, 100, true),
  ('Morning Flow Yoga', 'Start your day with movement', 'yoga', NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days' + INTERVAL '1 hour', 'Santa Monica Beach', 50, 20, 80, false),
  ('Hip Hop Fundamentals', 'Learn the basics', 'class', NOW() + INTERVAL '3 days', NOW() + INTERVAL '3 days' + INTERVAL '90 minutes', 'Downtown Dance Studio', 30, 30, 120, true);

-- Insert test challenges
INSERT INTO challenges (title, description, start_date, end_date, reward_danz, is_active)
VALUES 
  ('7-Day Movement Streak', 'Dance every day for a week!', CURRENT_DATE, CURRENT_DATE + 7, 100, true),
  ('Social Butterfly', 'Create 3 dance bonds this month', CURRENT_DATE, CURRENT_DATE + 30, 75, true),
  ('Early Bird', 'Attend 5 morning events', CURRENT_DATE, CURRENT_DATE + 14, 50, true);

-- Insert test rewards
INSERT INTO rewards (name, offchain_points)
VALUES 
  ('Daily Dance Bonus', 10),
  ('Event Attendance', 50),
  ('Perfect Week', 100);
```

## 🔗 Database Service Layer

The app now has a complete service layer in `src/services/danzDatabase.ts` with:

- **authService** - User authentication
- **profileService** - Profile management
- **walletService** - DANZ token operations
- **eventService** - Event CRUD and registration
- **socialService** - Posts, likes, comments, bonds
- **activityService** - Movement tracking
- **achievementService** - Badges and rewards
- **challengeService** - Challenge participation
- **notificationService** - Push notifications
- **settingsService** - User preferences
- **realtimeService** - Live updates
- **storageService** - File uploads

## 🎯 Next Steps

1. **Test Authentication**: Try signing up a test user
2. **Create Events**: Add some dance events
3. **Test Social Features**: Create posts, likes, comments
4. **Check Wallet**: Verify DANZ token operations
5. **Real-time Updates**: Test live notifications

## 🆘 Troubleshooting

If you see errors:

1. **"Table already exists"** - That's fine! The migration handles this
2. **"Permission denied"** - Check RLS policies are enabled
3. **"Invalid UUID"** - Make sure user IDs are valid UUIDs
4. **"Foreign key violation"** - User must exist before creating related data

## 📝 Important Notes

- The migration is **idempotent** - safe to run multiple times
- All tables have **RLS enabled** for security
- **Triggers automatically update** counts and timestamps
- **Welcome bonus of 100 DANZ** for new users
- **Storage buckets must be PUBLIC** for media access

## ✅ Success Checklist

- [ ] Migration run successfully
- [ ] Storage buckets created
- [ ] Test user can sign up
- [ ] Events table has sample data
- [ ] Notifications working
- [ ] DANZ tokens trackable

Your database is now ready for the DANZ mobile app! 🎉💃