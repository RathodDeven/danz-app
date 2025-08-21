const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Fix for @noble/hashes crypto warning and passkeys module
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@noble/hashes/crypto') {
    return {
      filePath: require.resolve('@noble/hashes/crypto'),
      type: 'sourceFile',
    };
  }
  
  // Mock react-native-passkeys since it's not needed for basic auth
  if (moduleName === 'react-native-passkeys') {
    return {
      filePath: path.resolve(__dirname, 'node_modules/react-native-passkeys/build/index.js'),
      type: 'sourceFile',
    };
  }
  
  // Default resolution
  return context.resolveRequest(context, moduleName, platform);
};

// Add extra node modules for Privy and other packages
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  crypto: require.resolve('expo-crypto'),
  zlib: require.resolve('browserify-zlib'),
  util: require.resolve('util'),
  http: require.resolve('stream-http'),
  https: require.resolve('https-browserify'),
  stream: require.resolve('stream-browserify'),
  events: require.resolve('events'),
  'react-native-passkeys': path.resolve(__dirname, 'node_modules/react-native-passkeys/build/index.js'),
};

module.exports = config;