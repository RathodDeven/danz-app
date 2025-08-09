# DANZ Mobile App - Supabase Database Setup Guide

## 🚀 Quick Setup

1. **Go to your Supabase Dashboard**
   - Navigate to: https://supabase.com/dashboard/project/eoajujwpdkfuicnoxetk

2. **Run the Migration**
   - Go to SQL Editor (left sidebar)
   - Click "New Query"
   - Copy and paste the entire contents of `migrations/001_initial_schema.sql`
   - Click "Run" to execute

3. **Verify Tables Created**
   - Go to Table Editor (left sidebar)
   - You should see these tables:
     - profiles
     - wallets
     - events
     - event_participants
     - dance_bonds
     - feed_posts
     - post_likes
     - post_comments
     - achievements
     - notifications
     - challenges
     - challenge_participants
     - transactions
     - referrals
     - user_settings

4. **Enable Authentication**
   - Go to Authentication → Settings
   - Enable Email auth
   - Enable these social providers (optional):
     - Google
     - Apple
     - Facebook

5. **Configure Storage Buckets** (for images/videos)
   - Go to Storage (left sidebar)
   - Create these buckets:
     - `avatars` (for profile pictures)
     - `event-images` (for event covers)
     - `post-media` (for feed content)
   - Set each bucket to PUBLIC

## 📊 Database Schema Overview

### Core Tables

- **profiles**: User profiles extending Supabase auth
- **wallets**: DANZ token balances and transactions
- **events**: Dance events and classes
- **event_participants**: Event registrations
- **dance_bonds**: Social connections between dancers
- **feed_posts**: Social media posts
- **achievements**: User achievements and badges
- **notifications**: Push notifications
- **challenges**: Dance challenges
- **transactions**: DANZ token transaction history

### Features Implemented

✅ **Authentication System**
- Email/password signup
- Social login support
- Profile creation on signup

✅ **DANZ Token Economy**
- Wallet management
- Transaction tracking
- Welcome bonus (100 DANZ)

✅ **Event Management**
- Event creation for facilitators
- Event registration
- Participant tracking
- Location-based events

✅ **Social Features**
- Feed posts with likes/comments
- Dance bonds between users
- User achievements
- Social notifications

✅ **Gamification**
- XP and level system
- Achievement badges
- Dance challenges
- Streak tracking

✅ **Row Level Security**
- Users can only edit their own data
- Public read access for events/posts
- Protected wallet/transaction data

## 🔐 Environment Variables

Add these to your `.env` file:

```env
EXPO_PUBLIC_SUPABASE_URL=https://eoajujwpdkfuicnoxetk.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvYWp1andwZGtmdWljbm94ZXRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ2NDQzMzQsImV4cCI6MjA3MDIyMDMzNH0.NpMiRO22b-y-7zHo-RhA0ZX8tHkSZiTk9jlWcF-UZEg
```

## 🧪 Test Data (Optional)

Run this SQL to add sample data:

```sql
-- Insert test events
INSERT INTO events (title, description, category, facilitator_id, date, time, location, venue_name, price_usd, reward_danz)
VALUES 
  ('Ecstatic Dance Venice', 'Free-form movement journey', 'Ecstatic Dance', (SELECT id FROM profiles LIMIT 1), CURRENT_DATE + 1, '19:00', 'Venice Beach', 'Venice Community Center', 25, 50),
  ('Morning Flow Yoga', 'Start your day with movement', 'Yoga Flow', (SELECT id FROM profiles LIMIT 1), CURRENT_DATE + 2, '07:00', 'Santa Monica', 'Beach Yoga Studio', 20, 30),
  ('Hip Hop Fundamentals', 'Learn the basics of hip hop', 'Hip Hop', (SELECT id FROM profiles LIMIT 1), CURRENT_DATE + 3, '18:00', 'Downtown LA', 'Urban Dance Studio', 30, 40);

-- Insert test challenges
INSERT INTO challenges (title, description, start_date, end_date, reward_danz)
VALUES 
  ('7-Day Movement Challenge', 'Dance every day for a week', CURRENT_DATE, CURRENT_DATE + 7, 100),
  ('Social Butterfly', 'Create 3 dance bonds this month', CURRENT_DATE, CURRENT_DATE + 30, 75);
```

## 🔄 Real-time Features

The database includes real-time capabilities for:
- Live feed updates
- Instant notifications
- Event participant counts
- Like/comment counts

## 📝 Next Steps

1. **Update App Context**: Integrate Supabase auth with AppContext
2. **Replace Mock Data**: Use real database queries
3. **Test Authentication**: Implement signup/login flows
4. **Add Image Upload**: Configure storage for media
5. **Enable Push Notifications**: Set up notification service

## 🆘 Troubleshooting

If you encounter issues:

1. **Check RLS Policies**: Ensure policies are correctly set
2. **Verify API Keys**: Make sure keys are correctly copied
3. **Check Network**: Ensure app can reach Supabase
4. **Review Logs**: Check Supabase dashboard logs for errors

## 📚 Resources

- [Supabase Docs](https://supabase.com/docs)
- [React Native + Supabase Guide](https://supabase.com/docs/guides/getting-started/tutorials/with-expo-react-native)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)