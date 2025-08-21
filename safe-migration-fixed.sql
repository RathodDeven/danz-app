-- DANZ NOW Safe Database Migration (FIXED)
-- This migration adds missing tables while preserving existing data
-- Fixed to work with existing events table structure

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- PHASE 1: Add username to profiles if missing
-- ============================================
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='profiles' AND column_name='username') THEN
        ALTER TABLE profiles ADD COLUMN username TEXT UNIQUE;
        -- Set default username from email
        UPDATE profiles SET username = SPLIT_PART(email, '@', 1) WHERE username IS NULL;
    END IF;
END $$;

-- ============================================
-- ENHANCE EXISTING EVENTS TABLE
-- Don't create new one since it exists with different structure
-- ============================================
DO $$ 
BEGIN
    -- Add missing columns to existing events table
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='facilitator_id') THEN
        ALTER TABLE events ADD COLUMN facilitator_id UUID REFERENCES profiles(id) ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='category') THEN
        ALTER TABLE events ADD COLUMN category TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='duration_minutes') THEN
        ALTER TABLE events ADD COLUMN duration_minutes INTEGER DEFAULT 60;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='location') THEN
        ALTER TABLE events ADD COLUMN location TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='max_participants') THEN
        ALTER TABLE events ADD COLUMN max_participants INTEGER DEFAULT 50;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='current_participants') THEN
        ALTER TABLE events ADD COLUMN current_participants INTEGER DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='price_usd') THEN
        ALTER TABLE events ADD COLUMN price_usd DECIMAL(10, 2) DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='price_danz') THEN
        ALTER TABLE events ADD COLUMN price_danz DECIMAL(10, 2) DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='reward_danz') THEN
        ALTER TABLE events ADD COLUMN reward_danz DECIMAL(10, 2) DEFAULT 10;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='bonus_danz') THEN
        ALTER TABLE events ADD COLUMN bonus_danz DECIMAL(10, 2) DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='image_url') THEN
        ALTER TABLE events ADD COLUMN image_url TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='status') THEN
        ALTER TABLE events ADD COLUMN status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled'));
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='featured') THEN
        ALTER TABLE events ADD COLUMN featured BOOLEAN DEFAULT false;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='events' AND column_name='updated_at') THEN
        ALTER TABLE events ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
    END IF;
END $$;

-- Create indexes for events (if not exist)
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_facilitator ON events(facilitator_id);
CREATE INDEX IF NOT EXISTS idx_events_starts_at ON events(starts_at);

-- ============================================
-- EVENT_PARTICIPANTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS event_participants (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'registered' CHECK (status IN ('registered', 'attended', 'cancelled')),
    payment_method TEXT CHECK (payment_method IN ('usd', 'danz', 'voucher')),
    payment_amount DECIMAL(10, 2),
    earned_danz DECIMAL(10, 2),
    checked_in_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(event_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_event_participants_event ON event_participants(event_id);
CREATE INDEX IF NOT EXISTS idx_event_participants_user ON event_participants(user_id);

-- ============================================
-- TRANSACTIONS TABLE (if missing)
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('earned', 'spent', 'received', 'sent', 'reward', 'bonus')),
    amount DECIMAL(10, 2) NOT NULL,
    description TEXT NOT NULL,
    status TEXT DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'failed')),
    metadata JSONB DEFAULT '{}',
    reference_id UUID,
    reference_type TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);

-- ============================================
-- NOTIFICATIONS TABLE (enhance if exists)
-- ============================================
DO $$ 
BEGIN
    -- Add missing columns to notifications if table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'notifications') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name='notifications' AND column_name='message') THEN
            ALTER TABLE notifications ADD COLUMN message TEXT;
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name='notifications' AND column_name='type') THEN
            ALTER TABLE notifications ADD COLUMN type TEXT DEFAULT 'system' CHECK (type IN ('event', 'social', 'reward', 'system'));
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name='notifications' AND column_name='data') THEN
            ALTER TABLE notifications ADD COLUMN data JSONB DEFAULT '{}';
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name='notifications' AND column_name='read') THEN
            ALTER TABLE notifications ADD COLUMN read BOOLEAN DEFAULT false;
        END IF;
    ELSE
        -- Create notifications table if it doesn't exist
        CREATE TABLE notifications (
            id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
            user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            message TEXT NOT NULL,
            type TEXT DEFAULT 'system' CHECK (type IN ('event', 'social', 'reward', 'system')),
            data JSONB DEFAULT '{}',
            read BOOLEAN DEFAULT false,
            created_at TIMESTAMPTZ DEFAULT NOW()
        );
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read);
CREATE INDEX IF NOT EXISTS idx_notifications_created ON notifications(created_at DESC);

-- ============================================
-- USER_SETTINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS user_settings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
    push_notifications BOOLEAN DEFAULT true,
    event_reminders BOOLEAN DEFAULT true,
    social_notifications BOOLEAN DEFAULT true,
    reward_notifications BOOLEAN DEFAULT true,
    location_services BOOLEAN DEFAULT false,
    privacy_mode BOOLEAN DEFAULT false,
    theme TEXT DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
    language TEXT DEFAULT 'en',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_settings_user ON user_settings(user_id);

-- ============================================
-- REFERRALS TABLE (enhance if exists)
-- ============================================
DO $$ 
BEGIN
    -- Add missing columns to referrals if table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'referrals') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name='referrals' AND column_name='referrer_reward') THEN
            ALTER TABLE referrals ADD COLUMN referrer_reward DECIMAL(10, 2) DEFAULT 50;
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name='referrals' AND column_name='referred_reward') THEN
            ALTER TABLE referrals ADD COLUMN referred_reward DECIMAL(10, 2) DEFAULT 100;
        END IF;
    ELSE
        -- Create referrals table if it doesn't exist
        CREATE TABLE referrals (
            id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
            referrer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
            referred_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
            referral_code TEXT UNIQUE,
            reward_claimed BOOLEAN DEFAULT false,
            referrer_reward DECIMAL(10, 2) DEFAULT 50,
            referred_reward DECIMAL(10, 2) DEFAULT 100,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            UNIQUE(referrer_id, referred_id)
        );
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id);
CREATE INDEX IF NOT EXISTS idx_referrals_code ON referrals(referral_code);

-- ============================================
-- ENHANCE POSTS TABLE (if exists)
-- ============================================
DO $$ 
BEGIN
    -- Check if posts table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'posts') THEN
        -- Add missing columns
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name='posts' AND column_name='likes_count') THEN
            ALTER TABLE posts ADD COLUMN likes_count INTEGER DEFAULT 0;
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name='posts' AND column_name='comments_count') THEN
            ALTER TABLE posts ADD COLUMN comments_count INTEGER DEFAULT 0;
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name='posts' AND column_name='shares_count') THEN
            ALTER TABLE posts ADD COLUMN shares_count INTEGER DEFAULT 0;
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name='posts' AND column_name='user_id') THEN
            ALTER TABLE posts ADD COLUMN user_id UUID REFERENCES profiles(id) ON DELETE CASCADE;
        END IF;
    ELSE
        -- Create posts table if it doesn't exist
        CREATE TABLE posts (
            id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
            user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
            content TEXT NOT NULL,
            media_url TEXT,
            media_type TEXT CHECK (media_type IN ('image', 'video')),
            event_id UUID REFERENCES events(id) ON DELETE SET NULL,
            likes_count INTEGER DEFAULT 0,
            comments_count INTEGER DEFAULT 0,
            shares_count INTEGER DEFAULT 0,
            is_featured BOOLEAN DEFAULT false,
            created_at TIMESTAMPTZ DEFAULT NOW()
        );
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_posts_user ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_created ON posts(created_at DESC);

-- ============================================
-- POST_LIKES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS post_likes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_post_likes_post ON post_likes(post_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_user ON post_likes(user_id);

-- ============================================
-- POST_COMMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS post_comments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_post_comments_post ON post_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_created ON post_comments(created_at DESC);

-- ============================================
-- CHALLENGES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS challenges (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reward_danz DECIMAL(10, 2) DEFAULT 0,
    participants_count INTEGER DEFAULT 0,
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_challenges_active ON challenges(is_active, end_date);

-- ============================================
-- CHALLENGE_PARTICIPANTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS challenge_participants (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    progress INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(challenge_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_challenge_participants_challenge ON challenge_participants(challenge_id);
CREATE INDEX IF NOT EXISTS idx_challenge_participants_user ON challenge_participants(user_id);

-- ============================================
-- SUBSCRIPTION TIERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS subscription_tiers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    price_usd DECIMAL(10, 2) NOT NULL,
    price_danz DECIMAL(10, 2),
    features JSONB DEFAULT '[]',
    max_events_per_month INTEGER,
    event_discount_percent INTEGER DEFAULT 0,
    bonus_danz_multiplier DECIMAL(3, 2) DEFAULT 1.0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default subscription tiers
INSERT INTO subscription_tiers (name, price_usd, price_danz, features, max_events_per_month, bonus_danz_multiplier)
VALUES 
    ('free', 0, 0, '["Basic features", "5 events per month"]', 5, 1.0),
    ('mover', 9.99, 500, '["All free features", "15 events per month", "10% event discount", "1.5x DANZ rewards"]', 15, 1.5),
    ('groover', 19.99, 900, '["All mover features", "Unlimited events", "20% event discount", "2x DANZ rewards", "Priority support"]', NULL, 2.0),
    ('legend', 39.99, 1500, '["All groover features", "VIP events", "30% event discount", "3x DANZ rewards", "Personal dance coach"]', NULL, 3.0)
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- USER_SUBSCRIPTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS user_subscriptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
    tier_id UUID REFERENCES subscription_tiers(id),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired', 'paused')),
    started_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    auto_renew BOOLEAN DEFAULT true,
    payment_method TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions(status);

-- ============================================
-- TRIGGER FUNCTIONS
-- ============================================

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
DO $$
BEGIN
    -- Events
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_events_updated_at') THEN
        CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    -- User settings
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_user_settings_updated_at') THEN
        CREATE TRIGGER update_user_settings_updated_at BEFORE UPDATE ON user_settings
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    -- User subscriptions
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_user_subscriptions_updated_at') THEN
        CREATE TRIGGER update_user_subscriptions_updated_at BEFORE UPDATE ON user_subscriptions
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Event participant count trigger
CREATE OR REPLACE FUNCTION update_event_participants_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE events 
        SET current_participants = COALESCE(current_participants, 0) + 1
        WHERE id = NEW.event_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE events 
        SET current_participants = GREATEST(COALESCE(current_participants, 0) - 1, 0)
        WHERE id = OLD.event_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_event_count') THEN
        CREATE TRIGGER update_event_count
            AFTER INSERT OR DELETE ON event_participants
            FOR EACH ROW EXECUTE FUNCTION update_event_participants_count();
    END IF;
END $$;

-- Post engagement triggers
CREATE OR REPLACE FUNCTION update_post_likes_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE posts 
        SET likes_count = COALESCE(likes_count, 0) + 1
        WHERE id = NEW.post_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE posts 
        SET likes_count = GREATEST(COALESCE(likes_count, 0) - 1, 0)
        WHERE id = OLD.post_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_likes_count') THEN
        CREATE TRIGGER update_likes_count
            AFTER INSERT OR DELETE ON post_likes
            FOR EACH ROW EXECUTE FUNCTION update_post_likes_count();
    END IF;
END $$;

CREATE OR REPLACE FUNCTION update_post_comments_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE posts 
        SET comments_count = COALESCE(comments_count, 0) + 1
        WHERE id = NEW.post_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE posts 
        SET comments_count = GREATEST(COALESCE(comments_count, 0) - 1, 0)
        WHERE id = OLD.post_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_comments_count') THEN
        CREATE TRIGGER update_comments_count
            AFTER INSERT OR DELETE ON post_comments
            FOR EACH ROW EXECUTE FUNCTION update_post_comments_count();
    END IF;
END $$;

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

-- Enable RLS on all tables
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid conflicts
DO $$
BEGIN
    -- Events policies
    DROP POLICY IF EXISTS "Events are viewable by everyone" ON events;
    DROP POLICY IF EXISTS "Facilitators can create events" ON events;
    DROP POLICY IF EXISTS "Facilitators can update own events" ON events;
    DROP POLICY IF EXISTS "Users can create events" ON events;
    DROP POLICY IF EXISTS "Users can update own events" ON events;
    
    -- Event participants policies
    DROP POLICY IF EXISTS "Event participants are viewable" ON event_participants;
    DROP POLICY IF EXISTS "Users can register for events" ON event_participants;
    DROP POLICY IF EXISTS "Users can update own participation" ON event_participants;
    
    -- Notifications policies
    DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
    DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
    
    -- User settings policies
    DROP POLICY IF EXISTS "Users can view own settings" ON user_settings;
    DROP POLICY IF EXISTS "Users can update own settings" ON user_settings;
    DROP POLICY IF EXISTS "Users can insert own settings" ON user_settings;
    
    -- Referrals policies
    DROP POLICY IF EXISTS "Users can view referrals they're part of" ON referrals;
    DROP POLICY IF EXISTS "Users can create referrals" ON referrals;
    
    -- Posts policies
    DROP POLICY IF EXISTS "Posts are viewable by everyone" ON posts;
    DROP POLICY IF EXISTS "Users can create posts" ON posts;
    DROP POLICY IF EXISTS "Users can update own posts" ON posts;
    DROP POLICY IF EXISTS "Users can delete own posts" ON posts;
    
    -- Transactions policies
    DROP POLICY IF EXISTS "Users can view own transactions" ON transactions;
    DROP POLICY IF EXISTS "Users can insert own transactions" ON transactions;
END $$;

-- Events policies
CREATE POLICY "Events are viewable by everyone" ON events
    FOR SELECT USING (true);

CREATE POLICY "Users can create events" ON events
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own events" ON events
    FOR UPDATE USING (auth.uid() = host_id OR auth.uid() = facilitator_id);

-- Event participants policies
CREATE POLICY "Event participants are viewable" ON event_participants
    FOR SELECT USING (true);

CREATE POLICY "Users can register for events" ON event_participants
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own participation" ON event_participants
    FOR UPDATE USING (auth.uid() = user_id);

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON notifications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON notifications
    FOR UPDATE USING (auth.uid() = user_id);

-- User settings policies
CREATE POLICY "Users can view own settings" ON user_settings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own settings" ON user_settings
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own settings" ON user_settings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Referrals policies
CREATE POLICY "Users can view referrals they're part of" ON referrals
    FOR SELECT USING (auth.uid() = referrer_id OR auth.uid() = referred_id);

CREATE POLICY "Users can create referrals" ON referrals
    FOR INSERT WITH CHECK (auth.uid() = referrer_id);

-- Posts policies
CREATE POLICY "Posts are viewable by everyone" ON posts
    FOR SELECT USING (true);

CREATE POLICY "Users can create posts" ON posts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own posts" ON posts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own posts" ON posts
    FOR DELETE USING (auth.uid() = user_id);

-- Post likes policies (if not exist)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'post_likes' AND policyname = 'Likes are viewable by everyone') THEN
        CREATE POLICY "Likes are viewable by everyone" ON post_likes
            FOR SELECT USING (true);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'post_likes' AND policyname = 'Users can like posts') THEN
        CREATE POLICY "Users can like posts" ON post_likes
            FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'post_likes' AND policyname = 'Users can unlike posts') THEN
        CREATE POLICY "Users can unlike posts" ON post_likes
            FOR DELETE USING (auth.uid() = user_id);
    END IF;
END $$;

-- Post comments policies (if not exist)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'post_comments' AND policyname = 'Comments are viewable by everyone') THEN
        CREATE POLICY "Comments are viewable by everyone" ON post_comments
            FOR SELECT USING (true);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'post_comments' AND policyname = 'Users can create comments') THEN
        CREATE POLICY "Users can create comments" ON post_comments
            FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'post_comments' AND policyname = 'Users can update own comments') THEN
        CREATE POLICY "Users can update own comments" ON post_comments
            FOR UPDATE USING (auth.uid() = user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'post_comments' AND policyname = 'Users can delete own comments') THEN
        CREATE POLICY "Users can delete own comments" ON post_comments
            FOR DELETE USING (auth.uid() = user_id);
    END IF;
END $$;

-- Challenges policies (if not exist)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'challenges' AND policyname = 'Challenges are viewable by everyone') THEN
        CREATE POLICY "Challenges are viewable by everyone" ON challenges
            FOR SELECT USING (true);
    END IF;
END $$;

-- Challenge participants policies (if not exist)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'challenge_participants' AND policyname = 'Challenge participants are viewable') THEN
        CREATE POLICY "Challenge participants are viewable" ON challenge_participants
            FOR SELECT USING (true);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'challenge_participants' AND policyname = 'Users can join challenges') THEN
        CREATE POLICY "Users can join challenges" ON challenge_participants
            FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'challenge_participants' AND policyname = 'Users can update own progress') THEN
        CREATE POLICY "Users can update own progress" ON challenge_participants
            FOR UPDATE USING (auth.uid() = user_id);
    END IF;
END $$;

-- Subscription tiers policies (if not exist)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'subscription_tiers' AND policyname = 'Subscription tiers are viewable by everyone') THEN
        CREATE POLICY "Subscription tiers are viewable by everyone" ON subscription_tiers
            FOR SELECT USING (true);
    END IF;
END $$;

-- User subscriptions policies (if not exist)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_subscriptions' AND policyname = 'Users can view own subscription') THEN
        CREATE POLICY "Users can view own subscription" ON user_subscriptions
            FOR SELECT USING (auth.uid() = user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_subscriptions' AND policyname = 'Users can manage own subscription') THEN
        CREATE POLICY "Users can manage own subscription" ON user_subscriptions
            FOR ALL USING (auth.uid() = user_id);
    END IF;
END $$;

-- Transactions policies
CREATE POLICY "Users can view own transactions" ON transactions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions" ON transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Create profile if not exists
    INSERT INTO profiles (id, email, name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', 'New User')
    )
    ON CONFLICT (id) DO NOTHING;
    
    -- Create wallet if not exists
    INSERT INTO wallets (user_id, balance)
    VALUES (NEW.id, 100) -- Welcome bonus
    ON CONFLICT (user_id) DO NOTHING;
    
    -- Create user settings if not exists
    INSERT INTO user_settings (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
    
    -- Record welcome bonus transaction
    INSERT INTO transactions (user_id, amount, type, description)
    VALUES (NEW.id, 100, 'bonus', 'Welcome bonus');
    
    -- Create welcome notification
    INSERT INTO notifications (user_id, title, message, type)
    VALUES (
        NEW.id,
        'Welcome to DANZ!',
        'You received 100 DANZ as a welcome bonus. Start dancing to earn more!',
        'system'
    );
    
    RETURN NEW;
EXCEPTION 
    WHEN OTHERS THEN
        -- Log error but don't fail user creation
        RAISE WARNING 'Error in handle_new_user: %', SQLERRM;
        RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create or replace trigger for new user creation
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created') THEN
        CREATE TRIGGER on_auth_user_created
            AFTER INSERT ON auth.users
            FOR EACH ROW EXECUTE FUNCTION handle_new_user();
    END IF;
END $$;

-- ============================================
-- GRANT PERMISSIONS
-- ============================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
DO $$
BEGIN
    RAISE NOTICE 'Safe migration (FIXED) completed successfully!';
    RAISE NOTICE 'Tables added/enhanced: events, notifications, user_settings, referrals, social features, challenges, subscriptions';
    RAISE NOTICE 'Existing data preserved. All operations are idempotent.';
END $$;