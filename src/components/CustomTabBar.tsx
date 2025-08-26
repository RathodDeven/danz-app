import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { hs, vs, fs, ms, rd } from '../utils/responsive';
import { theme as themeConfig } from '../styles/theme';

const { width: screenWidth } = Dimensions.get('window');

interface CustomTabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
  onDanzPress: () => void;
}

export const CustomTabBar: React.FC<CustomTabBarProps> = ({
  state,
  descriptors,
  navigation,
  onDanzPress,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const getIconName = (routeName: string, focused: boolean) => {
    switch (routeName) {
      case 'Home':
        return focused ? 'home' : 'home-outline';
      case 'Discover':
        return focused ? 'compass' : 'compass-outline';
      case 'Feed':
        return focused ? 'account-group' : 'account-group-outline';
      case 'Profile':
        return focused ? 'person' : 'person-outline';
      case 'Create':
        return focused ? 'add-circle' : 'add-circle-outline';
      default:
        return 'help-circle-outline';
    }
  };

  // Calculate proper spacing for icons around the center DANZ button
  const renderTabIcon = (route: any, index: number) => {
    const { options } = descriptors[route.key];
    const isFocused = state.index === index;
    const iconName = getIconName(route.name, isFocused);
    const color = isFocused ? theme.colors.primary : 'rgba(255, 255, 255, 0.8)';

    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    return (
      <TouchableOpacity
        key={index}
        onPress={onPress}
        style={styles.tab}
      >
        {route.name === 'Feed' ? (
          <MaterialCommunityIcons name={iconName as any} size={ms(24)} color={color} />
        ) : route.name === 'Create' ? (
          <Ionicons name={iconName as any} size={ms(24)} color={color} />
        ) : (
          <Ionicons name={iconName as any} size={ms(24)} color={color} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.tabBarContainer, { paddingBottom: insets.bottom }]}>
        <View style={styles.tabBar}>
          {/* Left side tabs */}
          <View style={styles.leftTabs}>
            {state.routes.slice(0, 2).map((route: any, index: number) => 
              renderTabIcon(route, index)
            )}
          </View>

          {/* Center space for DANZ button */}
          <View style={styles.centerSpace} />

          {/* Right side tabs */}
          <View style={styles.rightTabs}>
            {state.routes.slice(2).map((route: any, index: number) => 
              renderTabIcon(route, index + 2)
            )}
          </View>
        </View>
      </View>

      {/* Raised DANZ NOW Button */}
      <TouchableOpacity
        style={styles.danzButtonContainer}
        onPress={onDanzPress}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={['#FF6B6B', '#FF1493', '#B967FF']}
          style={styles.danzButtonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.danzButtonInner}>
            <Image
              source={require('../../assets/DANZ ICON WHITE.png')}
              style={styles.danzIcon}
              resizeMode="contain"
            />
          </View>
        </LinearGradient>
        
        {/* Glow effect */}
        <LinearGradient
          colors={['rgba(255, 20, 147, 0.3)', 'rgba(185, 103, 255, 0.3)', 'transparent']}
          style={styles.glowEffect}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  tabBarContainer: {
    flexDirection: 'row',
    backgroundColor: themeConfig.colors.tabBarBackground,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  tabBar: {
    flex: 1,
    flexDirection: 'row',
    height: Platform.OS === 'ios' ? vs(60) : vs(56),
    alignItems: 'center',
    paddingHorizontal: hs(10),
  },
  leftTabs: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  rightTabs: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  centerSpace: {
    width: hs(90), // Space for the DANZ button
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    paddingHorizontal: hs(10),
  },
  danzButtonContainer: {
    position: 'absolute',
    top: vs(-25),
    left: screenWidth / 2 - hs(35),
    width: ms(70),
    height: ms(70),
    borderRadius: ms(35),
    elevation: 10,
    shadowColor: '#FF1493',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: ms(15),
    zIndex: 10,
  },
  danzButtonGradient: {
    width: ms(70),
    height: ms(70),
    borderRadius: ms(35),
    padding: ms(3),
  },
  danzButtonInner: {
    flex: 1,
    backgroundColor: themeConfig.colors.modalBackground,
    borderRadius: ms(32),
    justifyContent: 'center',
    alignItems: 'center',
  },
  danzIcon: {
    width: ms(32),
    height: ms(32),
  },
  glowEffect: {
    position: 'absolute',
    top: 10,
    left: -10,
    right: -10,
    bottom: -20,
    borderRadius: ms(40),
    zIndex: -1,
  },
});