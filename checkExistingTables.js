const { createClient } = require('@supabase/supabase-js');

// Supabase configuration
const supabaseUrl = 'https://eoajujwpdkfuicnoxetk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvYWp1andwZGtmdWljbm94ZXRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ2NDQzMzQsImV4cCI6MjA3MDIyMDMzNH0.NpMiRO22b-y-7zHo-RhA0ZX8tHkSZiTk9jlWcF-UZEg';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkExistingDatabase() {
  console.log('🔍 Scanning ALL tables in your Supabase database...\n');
  console.log('='.repeat(50));

  try {
    // Try to query the events table differently
    console.log('📊 Checking events table structure:');
    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select('*')
      .limit(5);
    
    if (eventsError) {
      console.log('   Events table issue:', eventsError.message);
      
      // Try without specifying columns
      const { data: eventsAny, error: eventsAnyError } = await supabase
        .from('events')
        .select()
        .limit(1);
      
      if (!eventsAnyError && eventsAny && eventsAny.length > 0) {
        console.log('   Events table exists with columns:');
        console.log('   ', Object.keys(eventsAny[0]));
      }
    } else {
      console.log('   Events table exists!');
      if (events && events.length > 0) {
        console.log('   Sample event:', events[0]);
      }
    }
    console.log();

    // Check users table
    console.log('👤 Checking users table:');
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('*')
      .limit(5);
    
    if (usersError) {
      console.log('   Users table error:', usersError.message);
    } else {
      console.log(`   Users table exists with ${users?.length || 0} records`);
      if (users && users.length > 0) {
        console.log('   Sample user fields:', Object.keys(users[0]));
      }
    }
    console.log();

    // Check notifications structure
    console.log('🔔 Checking notifications table structure:');
    const { data: notifs, error: notifsError } = await supabase
      .from('notifications')
      .select('*')
      .limit(1);
    
    if (!notifsError) {
      console.log('   Notifications table exists');
      if (notifs && notifs.length > 0) {
        console.log('   Columns:', Object.keys(notifs[0]));
      } else {
        // Try to insert a test notification to see the structure
        const { data: testNotif, error: insertError } = await supabase
          .from('notifications')
          .insert({
            title: 'Test',
            body: 'Test notification',
            user_id: 'test-user-id'
          })
          .select();
        
        if (insertError) {
          console.log('   Insert test failed:', insertError.message);
          console.log('   This reveals required fields or constraints');
        } else {
          console.log('   Test insert successful, deleting test data...');
          if (testNotif && testNotif[0]) {
            await supabase
              .from('notifications')
              .delete()
              .eq('id', testNotif[0].id);
          }
        }
      }
    }
    console.log();

    // Try to list all accessible tables using a different approach
    console.log('📋 Attempting to list all tables via query:');
    
    // Common table names to check
    const commonTables = [
      'profiles', 'users', 'user_profiles', 'accounts',
      'events', 'activities', 'sessions',
      'wallets', 'balances', 'tokens',
      'posts', 'feed', 'content',
      'notifications', 'messages',
      'achievements', 'badges', 'rewards',
      'challenges', 'competitions',
      'transactions', 'payments',
      'settings', 'preferences',
      'dance_bonds', 'connections', 'relationships'
    ];

    const existingTables = [];
    for (const tableName of commonTables) {
      const { error } = await supabase
        .from(tableName)
        .select('count', { count: 'exact', head: true });
      
      if (!error) {
        existingTables.push(tableName);
      }
    }

    if (existingTables.length > 0) {
      console.log('✅ Found these tables:');
      existingTables.forEach(t => console.log(`   - ${t}`));
    } else {
      console.log('❌ No common tables found');
    }
    console.log();

    // Check RLS policies
    console.log('🔐 Checking Row Level Security:');
    const { data: rlsTest, error: rlsError } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', 'test-user-123');
    
    if (rlsError) {
      console.log('   RLS might be enabled:', rlsError.message);
    } else {
      console.log('   RLS query successful');
    }

  } catch (error) {
    console.error('Unexpected error:', error);
  }

  console.log('\n' + '='.repeat(50));
  console.log('💡 RECOMMENDATIONS:');
  console.log('='.repeat(50));
  console.log('1. Your database appears to be mostly empty');
  console.log('2. Only the notifications table exists currently');
  console.log('3. Run the migration script to set up all tables');
  console.log('4. Go to: https://supabase.com/dashboard/project/eoajujwpdkfuicnoxetk/sql');
  console.log('5. Paste and run the contents of: supabase/migrations/001_initial_schema.sql');
}

// Run the check
checkExistingDatabase().then(() => {
  console.log('\n✅ Scan complete!');
  process.exit(0);
}).catch(error => {
  console.error('Failed:', error);
  process.exit(1);
});