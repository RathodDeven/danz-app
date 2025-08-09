const { createClient } = require('@supabase/supabase-js');

// Supabase configuration
const supabaseUrl = 'https://eoajujwpdkfuicnoxetk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvYWp1andwZGtmdWljbm94ZXRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ2NDQzMzQsImV4cCI6MjA3MDIyMDMzNH0.NpMiRO22b-y-7zHo-RhA0ZX8tHkSZiTk9jlWcF-UZEg';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function analyzeSchema() {
  console.log('📊 ANALYZING YOUR EXISTING DANZ DATABASE SCHEMA\n');
  console.log('='.repeat(60));

  // 1. PROFILES
  console.log('\n👤 PROFILES TABLE:');
  const { data: profiles, error: profilesErr } = await supabase
    .from('profiles')
    .select('*')
    .limit(1);
  
  if (!profilesErr) {
    console.log('✅ Exists');
    if (profiles && profiles.length > 0) {
      console.log('   Columns:', Object.keys(profiles[0]).join(', '));
    }
    const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
  } else {
    console.log('❌ Error:', profilesErr.message);
  }

  // 2. USER_PROFILES  
  console.log('\n👥 USER_PROFILES TABLE:');
  const { data: userProfiles, error: userProfilesErr } = await supabase
    .from('user_profiles')
    .select('*')
    .limit(1);
  
  if (!userProfilesErr) {
    console.log('✅ Exists');
    if (userProfiles && userProfiles.length > 0) {
      console.log('   Columns:', Object.keys(userProfiles[0]).join(', '));
    }
    const { count } = await supabase.from('user_profiles').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
  } else {
    console.log('❌ Error:', userProfilesErr.message);
  }

  // 3. EVENTS
  console.log('\n🎉 EVENTS TABLE:');
  const { data: events, error: eventsErr } = await supabase
    .from('events')
    .select('*')
    .limit(1);
  
  if (!eventsErr && events && events.length > 0) {
    console.log('✅ Exists');
    console.log('   Columns:', Object.keys(events[0]).join(', '));
    const { count } = await supabase.from('events').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
    console.log('   Sample:', {
      title: events[0].title,
      type: events[0].type,
      starts_at: events[0].starts_at
    });
  }

  // 4. WALLETS
  console.log('\n💰 WALLETS TABLE:');
  const { data: wallets, error: walletsErr } = await supabase
    .from('wallets')
    .select('*')
    .limit(1);
  
  if (!walletsErr) {
    console.log('✅ Exists');
    if (wallets && wallets.length > 0) {
      console.log('   Columns:', Object.keys(wallets[0]).join(', '));
    }
    const { count } = await supabase.from('wallets').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
  }

  // 5. ACTIVITIES
  console.log('\n🏃 ACTIVITIES TABLE:');
  const { data: activities, error: activitiesErr } = await supabase
    .from('activities')
    .select('*')
    .limit(1);
  
  if (!activitiesErr) {
    console.log('✅ Exists');
    if (activities && activities.length > 0) {
      console.log('   Columns:', Object.keys(activities[0]).join(', '));
    }
    const { count } = await supabase.from('activities').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
  }

  // 6. REWARDS
  console.log('\n🏆 REWARDS TABLE:');
  const { data: rewards, error: rewardsErr } = await supabase
    .from('rewards')
    .select('*')
    .limit(1);
  
  if (!rewardsErr) {
    console.log('✅ Exists');
    if (rewards && rewards.length > 0) {
      console.log('   Columns:', Object.keys(rewards[0]).join(', '));
    }
    const { count } = await supabase.from('rewards').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
  }

  // 7. CHALLENGES
  console.log('\n🎯 CHALLENGES TABLE:');
  const { data: challenges, error: challengesErr } = await supabase
    .from('challenges')
    .select('*')
    .limit(1);
  
  if (!challengesErr) {
    console.log('✅ Exists');
    if (challenges && challenges.length > 0) {
      console.log('   Columns:', Object.keys(challenges[0]).join(', '));
    }
    const { count } = await supabase.from('challenges').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
  }

  // 8. FEED
  console.log('\n📱 FEED TABLE:');
  const { data: feed, error: feedErr } = await supabase
    .from('feed')
    .select('*')
    .limit(1);
  
  if (!feedErr) {
    console.log('✅ Exists');
    if (feed && feed.length > 0) {
      console.log('   Columns:', Object.keys(feed[0]).join(', '));
    }
    const { count } = await supabase.from('feed').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
  }

  // 9. POSTS
  console.log('\n📝 POSTS TABLE:');
  const { data: posts, error: postsErr } = await supabase
    .from('posts')
    .select('*')
    .limit(1);
  
  if (!postsErr) {
    console.log('✅ Exists');
    if (posts && posts.length > 0) {
      console.log('   Columns:', Object.keys(posts[0]).join(', '));
    }
    const { count } = await supabase.from('posts').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
  }

  // 10. DANCE_BONDS
  console.log('\n🤝 DANCE_BONDS TABLE:');
  const { data: bonds, error: bondsErr } = await supabase
    .from('dance_bonds')
    .select('*')
    .limit(1);
  
  if (!bondsErr) {
    console.log('✅ Exists');
    if (bonds && bonds.length > 0) {
      console.log('   Columns:', Object.keys(bonds[0]).join(', '));
    }
    const { count } = await supabase.from('dance_bonds').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
  }

  // 11. TRANSACTIONS
  console.log('\n💸 TRANSACTIONS TABLE:');
  const { data: transactions, error: transErr } = await supabase
    .from('transactions')
    .select('*')
    .limit(1);
  
  if (!transErr) {
    console.log('✅ Exists');
    if (transactions && transactions.length > 0) {
      console.log('   Columns:', Object.keys(transactions[0]).join(', '));
    }
    const { count } = await supabase.from('transactions').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
  }

  // 12. ACHIEVEMENTS
  console.log('\n🏅 ACHIEVEMENTS TABLE:');
  const { data: achievements, error: achievErr } = await supabase
    .from('achievements')
    .select('*')
    .limit(1);
  
  if (!achievErr) {
    console.log('✅ Exists'); 
    if (achievements && achievements.length > 0) {
      console.log('   Columns:', Object.keys(achievements[0]).join(', '));
    }
    const { count } = await supabase.from('achievements').select('*', { count: 'exact', head: true });
    console.log(`   Records: ${count || 0}`);
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 SCHEMA ANALYSIS SUMMARY:');
  console.log('='.repeat(60));
  console.log('\nYour database has an existing schema that appears to be');
  console.log('already set up for a dance/movement platform!');
  console.log('\nKey findings:');
  console.log('- Events table uses starts_at/ends_at instead of date/time');
  console.log('- Many tables already exist but may need adjustment');
  console.log('- The schema seems functional for the DANZ app');
  console.log('\n✅ You can work with the existing schema or modify it as needed!');
}

// Run analysis
analyzeSchema().then(() => {
  process.exit(0);
}).catch(error => {
  console.error('Error:', error);
  process.exit(1);
});