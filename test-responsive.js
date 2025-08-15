#!/usr/bin/env node

// Test script to verify responsive design implementation
console.log('🔍 Checking responsive design implementation...\n');

const fs = require('fs');
const path = require('path');

const checkFile = (filePath, fileName) => {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const checks = {
      'useWindowDimensions': content.includes('useWindowDimensions'),
      'numberOfLines': content.includes('numberOfLines'),
      'adjustsFontSizeToFit': content.includes('adjustsFontSizeToFit'),
      'flex: 1': content.includes('flex: 1'),
      'isSmallScreen': content.includes('isSmallScreen'),
    };

    console.log(`✅ ${fileName}:`);
    Object.entries(checks).forEach(([key, value]) => {
      console.log(`   ${value ? '✓' : '✗'} ${key}`);
    });
    console.log('');
    
    return checks;
  } catch (error) {
    console.log(`❌ Error reading ${fileName}: ${error.message}\n`);
    return null;
  }
};

const files = [
  { name: 'ProfileScreen.tsx', path: './src/screens/ProfileScreen.tsx' },
  { name: 'DashboardScreen.tsx', path: './src/screens/DashboardScreen.tsx' },
  { name: 'EventDetailsModal.tsx', path: './src/screens/EventDetailsModal.tsx' },
  { name: 'EventRegistrationScreen.tsx', path: './src/screens/EventRegistrationScreen.tsx' },
  { name: 'DiscoverScreen.tsx', path: './src/screens/DiscoverScreen.tsx' },
];

let totalChecks = 0;
let passedChecks = 0;

files.forEach(file => {
  const fullPath = path.join(__dirname, file.path);
  const result = checkFile(fullPath, file.name);
  if (result) {
    const fileChecks = Object.values(result);
    totalChecks += fileChecks.length;
    passedChecks += fileChecks.filter(Boolean).length;
  }
});

console.log('═══════════════════════════════════════');
console.log(`📊 Summary: ${passedChecks}/${totalChecks} checks passed`);
console.log(`📱 Responsive implementation: ${Math.round((passedChecks/totalChecks) * 100)}% complete`);

if (passedChecks === totalChecks) {
  console.log('🎉 All responsive design features implemented!');
} else {
  console.log('⚠️  Some responsive features still need implementation');
}

console.log('\n💡 Next steps:');
console.log('1. Test on iPhone 12 Pro Max (390x844)');
console.log('2. Test on iPhone SE (375x667)');
console.log('3. Test with iOS Accessibility Large Text');
console.log('4. Run: npm run ios to test in simulator');