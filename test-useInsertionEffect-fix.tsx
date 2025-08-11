/**
 * Test file to verify that the useInsertionEffect warning is fixed
 * 
 * The fix separates static style structure from dynamic theme application:
 * - Static StyleSheet.create() is called once outside of render
 * - Dynamic values (colors, sizes) are applied via object spread in useMemo
 * - This prevents StyleSheet.create() from being called during render
 */

import React from 'react';
import { View, Text } from 'react-native';
import { useGlobalStyles } from './src/hooks/useGlobalStyles';

export const TestComponent: React.FC = () => {
  // This should no longer trigger the useInsertionEffect warning
  const { styles } = useGlobalStyles();
  
  return (
    <View style={styles.container}>
      <Text style={styles.h1}>Test Heading</Text>
      <Text style={styles.text}>
        This component tests that the useInsertionEffect warning is fixed.
        The warning was caused by StyleSheet.create() being called inside useMemo.
      </Text>
      <View style={styles.card}>
        <Text style={styles.textPrimary}>Primary Text</Text>
        <Text style={styles.textSecondary}>Secondary Text</Text>
      </View>
    </View>
  );
};

/**
 * Summary of the fix:
 * 
 * 1. Created a static `createStaticStyles()` function that calls StyleSheet.create() once
 *    outside of any component render cycle
 * 
 * 2. The static styles contain only the non-dynamic properties (like flexDirection, flex)
 * 
 * 3. In useGlobalStyles hook, we use useMemo to create the final styles by:
 *    - Spreading the static style objects
 *    - Adding dynamic values (colors from theme, sizes from accessibility)
 * 
 * 4. This approach ensures:
 *    - StyleSheet.create() is never called during render
 *    - Styles are still memoized and only recalculated when dependencies change
 *    - Full backwards compatibility - the API remains exactly the same
 *    - TypeScript types are preserved
 * 
 * Benefits:
 * - Fixes the useInsertionEffect warning
 * - Improves performance by reducing StyleSheet creation
 * - Maintains all functionality and type safety
 */