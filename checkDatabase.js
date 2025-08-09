const { createClient } = require('@supabase/supabase-js');

// Supabase configuration
const supabaseUrl = 'https://eoajujwpdkfuicnoxetk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvYWp1andwZGtmdWljbm94ZXRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ2NDQzMzQsImV4cCI6MjA3MDIyMDMzNH0.NpMiRO22b-y-7zHo-RhA0ZX8tHkSZiTk9jlWcF-UZEg';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Function to check database structure and data
async function checkDatabase() {
  console.log('🔍 Checking DANZ Database Structure...\n');
  console.log('='.repeat(50));

  try {
    // 1. Check if we can connect
    const { data: healthCheck, error: healthError } = await supabase
      .from('profiles')
      .select('count', { count: 'exact', head: true });
    
    if (healthError) {
      console.log('❌ Database connection error:', healthError.message);
      console.log('\nThis might mean the tables haven\'t been created yet.');
      return;
    }

    console.log('✅ Database connection successful!\n');

    // 2. Check profiles table
    console.log('📊 PROFILES TABLE:');
    const { data: profiles, error: profilesError, count: profileCount } = await supabase
      .from('profiles')
      .select('*', { count: 'exact' })
      .limit(5);
    
    if (profilesError) {
      console.log('❌ Profiles table error:', profilesError.message);
    } else {
      console.log(`   Total profiles: ${profileCount || 0}`);
      if (profiles && profiles.length > 0) {
        console.log('   Sample profiles:');
        profiles.forEach(p => {
          console.log(`   - ${p.username || 'No username'} (${p.role || 'dancer'})`);
        });
      }
    }
    console.log();

    // 3. Check wallets table
    console.log('💰 WALLETS TABLE:');
    const { data: wallets, error: walletsError, count: walletCount } = await supabase
      .from('wallets')
      .select('*', { count: 'exact' })
      .limit(5);
    
    if (walletsError) {
      console.log('❌ Wallets table error:', walletsError.message);
    } else {
      console.log(`   Total wallets: ${walletCount || 0}`);
      if (wallets && wallets.length > 0) {
        const totalDanz = wallets.reduce((sum, w) => sum + (w.danz_balance || 0), 0);
        console.log(`   Total DANZ in circulation: ${totalDanz}`);
      }
    }
    console.log();

    // 4. Check events table
    console.log('🎉 EVENTS TABLE:');
    const { data: events, error: eventsError, count: eventCount } = await supabase
      .from('events')
      .select('*', { count: 'exact' })
      .order('date', { ascending: true })
      .limit(5);
    
    if (eventsError) {
      console.log('❌ Events table error:', eventsError.message);
    } else {
      console.log(`   Total events: ${eventCount || 0}`);
      if (events && events.length > 0) {
        console.log('   Upcoming events:');
        events.forEach(e => {
          console.log(`   - ${e.title} on ${e.date} at ${e.location}`);
        });
      }
    }
    console.log();

    // 5. Check event_participants table
    console.log('👥 EVENT PARTICIPANTS TABLE:');
    const { data: participants, error: participantsError, count: participantCount } = await supabase
      .from('event_participants')
      .select('*', { count: 'exact' })
      .limit(5);
    
    if (participantsError) {
      console.log('❌ Event participants table error:', participantsError.message);
    } else {
      console.log(`   Total registrations: ${participantCount || 0}`);
    }
    console.log();

    // 6. Check dance_bonds table
    console.log('🤝 DANCE BONDS TABLE:');
    const { data: bonds, error: bondsError, count: bondCount } = await supabase
      .from('dance_bonds')
      .select('*', { count: 'exact' })
      .limit(5);
    
    if (bondsError) {
      console.log('❌ Dance bonds table error:', bondsError.message);
    } else {
      console.log(`   Total bonds: ${bondCount || 0}`);
    }
    console.log();

    // 7. Check feed_posts table
    console.log('📱 FEED POSTS TABLE:');
    const { data: posts, error: postsError, count: postCount } = await supabase
      .from('feed_posts')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(5);
    
    if (postsError) {
      console.log('❌ Feed posts table error:', postsError.message);
    } else {
      console.log(`   Total posts: ${postCount || 0}`);
      if (posts && posts.length > 0) {
        console.log('   Recent posts:');
        posts.forEach(p => {
          console.log(`   - "${p.content.substring(0, 50)}..." (${p.likes_count} likes)`);
        });
      }
    }
    console.log();

    // 8. Check achievements table
    console.log('🏆 ACHIEVEMENTS TABLE:');
    const { data: achievements, error: achievementsError, count: achievementCount } = await supabase
      .from('achievements')
      .select('*', { count: 'exact' })
      .limit(5);
    
    if (achievementsError) {
      console.log('❌ Achievements table error:', achievementsError.message);
    } else {
      console.log(`   Total achievements earned: ${achievementCount || 0}`);
    }
    console.log();

    // 9. Check notifications table
    console.log('🔔 NOTIFICATIONS TABLE:');
    const { data: notifications, error: notificationsError, count: notificationCount } = await supabase
      .from('notifications')
      .select('*', { count: 'exact' })
      .limit(5);
    
    if (notificationsError) {
      console.log('❌ Notifications table error:', notificationsError.message);
    } else {
      console.log(`   Total notifications: ${notificationCount || 0}`);
    }
    console.log();

    // 10. Check challenges table
    console.log('🎯 CHALLENGES TABLE:');
    const { data: challenges, error: challengesError, count: challengeCount } = await supabase
      .from('challenges')
      .select('*', { count: 'exact' })
      .limit(5);
    
    if (challengesError) {
      console.log('❌ Challenges table error:', challengesError.message);
    } else {
      console.log(`   Total challenges: ${challengeCount || 0}`);
      if (challenges && challenges.length > 0) {
        console.log('   Active challenges:');
        challenges.forEach(c => {
          console.log(`   - ${c.title} (${c.reward_danz} DANZ reward)`);
        });
      }
    }
    console.log();

    // 11. Check transactions table
    console.log('💸 TRANSACTIONS TABLE:');
    const { data: transactions, error: transactionsError, count: transactionCount } = await supabase
      .from('transactions')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(5);
    
    if (transactionsError) {
      console.log('❌ Transactions table error:', transactionsError.message);
    } else {
      console.log(`   Total transactions: ${transactionCount || 0}`);
      if (transactions && transactions.length > 0) {
        console.log('   Recent transactions:');
        transactions.forEach(t => {
          console.log(`   - ${t.type}: ${t.amount} DANZ - ${t.description}`);
        });
      }
    }
    console.log();

    // Summary
    console.log('='.repeat(50));
    console.log('📊 DATABASE SUMMARY:');
    console.log('='.repeat(50));
    
    const tablesChecked = [
      { name: 'profiles', error: profilesError, count: profileCount },
      { name: 'wallets', error: walletsError, count: walletCount },
      { name: 'events', error: eventsError, count: eventCount },
      { name: 'event_participants', error: participantsError, count: participantCount },
      { name: 'dance_bonds', error: bondsError, count: bondCount },
      { name: 'feed_posts', error: postsError, count: postCount },
      { name: 'achievements', error: achievementsError, count: achievementCount },
      { name: 'notifications', error: notificationsError, count: notificationCount },
      { name: 'challenges', error: challengesError, count: challengeCount },
      { name: 'transactions', error: transactionsError, count: transactionCount },
    ];

    const existingTables = tablesChecked.filter(t => !t.error);
    const missingTables = tablesChecked.filter(t => t.error);

    console.log(`✅ Existing tables: ${existingTables.length}/10`);
    if (existingTables.length > 0) {
      existingTables.forEach(t => {
        console.log(`   - ${t.name}: ${t.count || 0} records`);
      });
    }

    if (missingTables.length > 0) {
      console.log(`\n❌ Missing tables: ${missingTables.length}/10`);
      missingTables.forEach(t => {
        console.log(`   - ${t.name}`);
      });
      console.log('\n⚠️  Please run the migration script to create missing tables.');
    }

    // Check auth
    console.log('\n🔐 AUTH STATUS:');
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      console.log(`   Logged in as: ${user.email}`);
      console.log(`   User ID: ${user.id}`);
    } else {
      console.log('   Not logged in');
    }

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

// Run the check
checkDatabase().then(() => {
  console.log('\n✅ Database check complete!');
  process.exit(0);
}).catch(error => {
  console.error('Failed to check database:', error);
  process.exit(1);
});