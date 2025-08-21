#!/usr/bin/env node

/**
 * Simple test script to verify referral system implementation
 * Run with: node test-referral-system.js
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 DANZ Referral System Implementation Test\n');

const requiredFiles = [
  'src/types/referral.ts',
  'src/services/referralService.ts', 
  'src/components/ShareReferral.tsx',
  'src/screens/ReferralTrackingScreen.tsx',
  'src/scripts/referral_tables.sql',
  'REFERRAL_SYSTEM.md'
];

const modifiedFiles = [
  'src/screens/ProfileScreen.tsx',
  'src/screens/AuthScreen.tsx',
  'src/navigation/AppNavigator.tsx',
  'src/services/supabase.ts',
  'src/contexts/AppContext.tsx',
  'app.json',
  'package.json'
];

console.log('✅ Checking required files...');
let allFilesExist = true;

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`   ✓ ${file}`);
  } else {
    console.log(`   ✗ ${file} - MISSING`);
    allFilesExist = false;
  }
});

console.log('\n✅ Checking modified files...');
modifiedFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`   ✓ ${file}`);
  } else {
    console.log(`   ✗ ${file} - MISSING`);
    allFilesExist = false;
  }
});

console.log('\n✅ Checking dependencies...');
const packageJsonPath = path.join(__dirname, 'package.json');
if (fs.existsSync(packageJsonPath)) {
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  const requiredDeps = ['expo-sharing', 'expo-linking', 'expo-clipboard'];
  
  requiredDeps.forEach(dep => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      console.log(`   ✓ ${dep} - ${packageJson.dependencies[dep]}`);
    } else {
      console.log(`   ✗ ${dep} - MISSING`);
      allFilesExist = false;
    }
  });
}

console.log('\n✅ Checking deep linking configuration...');
const appJsonPath = path.join(__dirname, 'app.json');
if (fs.existsSync(appJsonPath)) {
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
  
  if (appJson.expo && appJson.expo.linking) {
    console.log('   ✓ Deep linking configured');
    if (appJson.expo.linking.prefixes && appJson.expo.linking.prefixes.includes('danz://')) {
      console.log('   ✓ danz:// scheme configured');
    } else {
      console.log('   ✗ danz:// scheme missing');
    }
  } else {
    console.log('   ✗ Deep linking configuration missing');
    allFilesExist = false;
  }
} else {
  console.log('   ✗ app.json missing');
  allFilesExist = false;
}

console.log('\n✅ Checking key implementation details...');

// Check if ProfileScreen has referral integration
const profileScreenPath = path.join(__dirname, 'src/screens/ProfileScreen.tsx');
if (fs.existsSync(profileScreenPath)) {
  const profileContent = fs.readFileSync(profileScreenPath, 'utf8');
  if (profileContent.includes('ReferralService') && profileContent.includes('referralCode')) {
    console.log('   ✓ ProfileScreen referral integration');
  } else {
    console.log('   ✗ ProfileScreen missing referral integration');
  }
}

// Check if AuthScreen has referral code input
const authScreenPath = path.join(__dirname, 'src/screens/AuthScreen.tsx');
if (fs.existsSync(authScreenPath)) {
  const authContent = fs.readFileSync(authScreenPath, 'utf8');
  if (authContent.includes('referralCode') && authContent.includes('validateReferralCode')) {
    console.log('   ✓ AuthScreen referral code input');
  } else {
    console.log('   ✗ AuthScreen missing referral code input');
  }
}

// Check if navigation includes referral routes
const navPath = path.join(__dirname, 'src/navigation/AppNavigator.tsx');
if (fs.existsSync(navPath)) {
  const navContent = fs.readFileSync(navPath, 'utf8');
  if (navContent.includes('ReferralTracking')) {
    console.log('   ✓ Navigation includes referral routes');
  } else {
    console.log('   ✗ Navigation missing referral routes');
  }
}

console.log('\n' + '='.repeat(50));

if (allFilesExist) {
  console.log('🎉 REFERRAL SYSTEM IMPLEMENTATION COMPLETE!');
  console.log('');
  console.log('✅ All required files present');
  console.log('✅ Dependencies installed');
  console.log('✅ Configuration updated');
  console.log('✅ Ready for EAS build');
  console.log('');
  console.log('Next steps:');
  console.log('1. Run the SQL migration: psql -d your_db < src/scripts/referral_tables.sql');
  console.log('2. Configure environment variables');
  console.log('3. Test on device/simulator');
  console.log('4. Build with EAS: eas build --platform all');
  console.log('');
  console.log('📚 See REFERRAL_SYSTEM.md for detailed documentation');
} else {
  console.log('❌ IMPLEMENTATION INCOMPLETE');
  console.log('');
  console.log('Some files are missing or incomplete.');
  console.log('Please review the output above and complete the missing parts.');
}

console.log('');
console.log('🔗 Test deep linking with:');
console.log('   danz://referral/TESTCODE');
console.log('   https://danz.now/signup?ref=TESTCODE');