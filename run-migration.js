#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY; // You'll need to add this to .env

if (!supabaseUrl) {
  console.error('❌ EXPO_PUBLIC_SUPABASE_URL not found in environment variables');
  process.exit(1);
}

console.log('🚀 DANZ NOW Database Migration Tool');
console.log('====================================');
console.log(`📍 Supabase URL: ${supabaseUrl}`);

// Read migration file
const migrationPath = path.join(__dirname, 'safe-migration.sql');
const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

console.log('\n📋 Migration Summary:');
console.log('- Adding events and event_participants tables');
console.log('- Adding notifications system');
console.log('- Adding user_settings for preferences');
console.log('- Adding referrals tracking');
console.log('- Adding social features (posts, likes, comments)');
console.log('- Adding challenges system');
console.log('- Adding subscription tiers');
console.log('- Setting up triggers and RLS policies');

console.log('\n⚠️  IMPORTANT: This migration is safe and idempotent');
console.log('It will NOT delete any existing data');
console.log('It uses CREATE TABLE IF NOT EXISTS for all operations');

console.log('\n📝 To run this migration:');
console.log('1. Go to your Supabase dashboard: ' + supabaseUrl);
console.log('2. Navigate to SQL Editor');
console.log('3. Create a new query');
console.log('4. Copy the contents of safe-migration.sql');
console.log('5. Run the query');
console.log('\nAlternatively, you can use the Supabase CLI:');
console.log('npx supabase db push --db-url "' + supabaseUrl.replace('https://', 'postgresql://postgres:[YOUR-PASSWORD]@db.') + '.supabase.co:5432/postgres"');

console.log('\n✅ Migration file created: safe-migration.sql');
console.log('📌 Location: ' + migrationPath);

// Create a test connection function
async function testConnection() {
  console.log('\n🔍 Testing database connection...');
  
  const supabase = createClient(
    supabaseUrl,
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
  );

  try {
    // Test query to check existing tables
    const { data: tables, error } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);

    if (error) {
      console.log('⚠️  Connection test failed:', error.message);
    } else {
      console.log('✅ Successfully connected to database');
      
      // Check which tables exist
      console.log('\n📊 Checking existing tables:');
      const tablesToCheck = [
        'profiles', 'wallets', 'transactions', 'events', 
        'notifications', 'user_settings', 'referrals', 'posts'
      ];
      
      for (const table of tablesToCheck) {
        try {
          const { error: tableError } = await supabase
            .from(table)
            .select('id')
            .limit(1);
          
          if (tableError) {
            console.log(`  ❌ ${table} - Not found (will be created)`);
          } else {
            console.log(`  ✅ ${table} - Exists`);
          }
        } catch (e) {
          console.log(`  ❌ ${table} - Not found (will be created)`);
        }
      }
    }
  } catch (err) {
    console.error('❌ Connection error:', err.message);
  }
}

// Run the test
testConnection().then(() => {
  console.log('\n🎯 Next Steps:');
  console.log('1. Review the migration file: safe-migration.sql');
  console.log('2. Run it in Supabase SQL Editor');
  console.log('3. Test the app with the new database structure');
});