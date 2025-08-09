const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabase configuration
const supabaseUrl = 'https://eoajujwpdkfuicnoxetk.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvYWp1andwZGtmdWljbm94ZXRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ2NDQzMzQsImV4cCI6MjA3MDIyMDMzNH0.NpMiRO22b-y-7zHo-RhA0ZX8tHkSZiTk9jlWcF-UZEg';

// Note: For running DDL commands, you'd typically need the service_role key
// Since we don't have it, we'll provide the SQL that needs to be run

console.log('🚀 DANZ Database Migration Runner\n');
console.log('=' .repeat(60));

async function runMigration() {
  try {
    // Read the migration file
    const migrationPath = path.join(__dirname, 'supabase/migrations/002_add_missing_tables.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    console.log('\n📋 Migration file loaded successfully!');
    console.log(`   File: ${migrationPath}`);
    console.log(`   Size: ${(migrationSQL.length / 1024).toFixed(2)} KB`);
    
    console.log('\n⚠️  IMPORTANT: Since we\'re using the anon key, we cannot run DDL commands directly.');
    console.log('   You have two options to run the migration:\n');
    
    console.log('OPTION 1: Use Supabase Dashboard (Recommended)');
    console.log('=' .repeat(60));
    console.log('1. Go to: https://supabase.com/dashboard/project/eoajujwpdkfuicnoxetk/sql');
    console.log('2. Click "New Query"');
    console.log('3. Paste the migration SQL (already copied to clipboard if possible)');
    console.log('4. Click "Run"\n');

    console.log('OPTION 2: Use Supabase CLI with Service Key');
    console.log('=' .repeat(60));
    console.log('1. Get your service_role key from:');
    console.log('   https://supabase.com/dashboard/project/eoajujwpdkfuicnoxetk/settings/api');
    console.log('2. Save it to .env file as SUPABASE_SERVICE_KEY=your_key_here');
    console.log('3. Run: npx supabase db push\n');

    console.log('OPTION 3: Use psql Direct Connection');
    console.log('=' .repeat(60));
    console.log('1. Get connection string from:');
    console.log('   https://supabase.com/dashboard/project/eoajujwpdkfuicnoxetk/settings/database');
    console.log('2. Run: psql "your_connection_string" -f supabase/migrations/002_add_missing_tables.sql\n');

    // Let's at least check what tables exist
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    console.log('📊 Current Database Status:');
    console.log('=' .repeat(60));

    // Check existing tables
    const tables = [
      'profiles', 'wallets', 'events', 'event_participants',
      'dance_bonds', 'posts', 'post_likes', 'post_comments',
      'achievements', 'notifications', 'challenges', 'challenge_participants',
      'transactions', 'referrals', 'user_settings', 'activities', 'rewards'
    ];

    const existing = [];
    const missing = [];

    for (const table of tables) {
      const { error } = await supabase
        .from(table)
        .select('count', { count: 'exact', head: true });
      
      if (error) {
        missing.push(table);
      } else {
        existing.push(table);
      }
    }

    console.log(`\n✅ Existing tables (${existing.length}):`);
    existing.forEach(t => console.log(`   - ${t}`));
    
    if (missing.length > 0) {
      console.log(`\n❌ Missing tables (${missing.length}):`);
      missing.forEach(t => console.log(`   - ${t}`));
      console.log('\n⚠️  Please run the migration to create missing tables!');
    } else {
      console.log('\n🎉 All tables exist! Migration may have already been run.');
    }

    // Save migration to a file for easy access
    const outputPath = path.join(__dirname, 'MIGRATION_TO_RUN.sql');
    fs.writeFileSync(outputPath, migrationSQL);
    console.log(`\n💾 Migration SQL saved to: ${outputPath}`);
    console.log('   You can copy this file\'s contents to run in Supabase Dashboard.\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Alternative: Try to test if we can at least read from tables
async function testConnection() {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  
  console.log('\n🔌 Testing Database Connection...');
  console.log('=' .repeat(60));
  
  // Test auth
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) {
    console.log('   Auth Status: Not authenticated (using anon key)');
  } else {
    console.log('   Auth Status: Connected');
  }

  // Test events table
  const { data: events, error: eventsError } = await supabase
    .from('events')
    .select('count', { count: 'exact', head: true });
  
  if (!eventsError) {
    console.log(`   Events table: Accessible`);
  }

  // Test notifications
  const { data: notifs, error: notifsError } = await supabase
    .from('notifications')
    .select('count', { count: 'exact', head: true });
  
  if (!notifsError) {
    console.log(`   Notifications table: Accessible`);
  }

  console.log('\n✅ Connection test complete!\n');
}

// Run the migration check
runMigration().then(() => {
  return testConnection();
}).then(() => {
  console.log('=' .repeat(60));
  console.log('📝 Next Steps:');
  console.log('=' .repeat(60));
  console.log('1. Run the migration using one of the options above');
  console.log('2. Create storage buckets (avatars, event-images, post-media)');
  console.log('3. Test with: node checkDatabase.js');
  console.log('4. Start the app: npm start\n');
  process.exit(0);
}).catch(error => {
  console.error('Failed:', error);
  process.exit(1);
});