const createExpoWebpackConfigAsync = require('@expo/webpack-config');
const path = require('path');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(
    {
      ...env,
      babel: {
        dangerouslyAddModulePathsToTranspile: [
          '@supabase/supabase-js',
          'expo-blur',
          'expo-haptics',
          'expo-sensors',
          'expo-location',
          'expo-notifications',
          'expo-image-picker',
          'expo-video',
          'expo-keep-awake',
        ]
      },
    },
    argv
  );
  
  // Customize the config before returning it
  config.resolve.alias = {
    ...config.resolve.alias,
    'react-native$': 'react-native-web',
    'react-native-linear-gradient': 'react-native-web-linear-gradient',
    'expo-linear-gradient': 'react-native-web-linear-gradient',
    'expo-blur': path.resolve(__dirname, 'src/utils/platformUtils.tsx'),
    'expo-haptics': path.resolve(__dirname, 'src/utils/platformUtils.tsx'),
    'expo-sensors': path.resolve(__dirname, 'src/utils/platformUtils.tsx'),
    'expo-location': path.resolve(__dirname, 'src/utils/platformUtils.tsx'),
    'expo-notifications': path.resolve(__dirname, 'src/utils/platformUtils.tsx'),
    'expo-image-picker': path.resolve(__dirname, 'src/utils/platformUtils.tsx'),
    'expo-keep-awake': path.resolve(__dirname, 'src/utils/platformUtils.tsx'),
  };

  // Handle video files for web
  config.module.rules.push({
    test: /\.(mp4|webm|ogg|mp3|wav|flac|aac)$/,
    use: {
      loader: 'file-loader',
      options: {
        name: '[name].[hash].[ext]',
        outputPath: 'static/media/',
      },
    },
  });

  // Add fallbacks for Node.js modules not available in the browser
  config.resolve.fallback = {
    ...config.resolve.fallback,
    crypto: false,
    stream: false,
    buffer: false,
  };

  // Ignore native modules that don't work on web
  config.module.rules.push({
    test: /\.(ios|android)\.(js|jsx|ts|tsx)$/,
    loader: 'ignore-loader',
  });

  return config;
};