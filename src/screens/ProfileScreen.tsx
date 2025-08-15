import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Image,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../contexts/ThemeContext';
import { useGlobalStyles } from '../hooks/useGlobalStyles';
import { designSystem } from '../styles/designSystem';
import { profileService } from '../services/supabase';
import { useNavigation, useRoute } from '@react-navigation/native';

export const ProfileScreen: React.FC = () => {
  const { state, updateProfile, logout } = useApp();
  const { theme, themeName, setTheme, availableThemes, startThemePreview } = useTheme();
  const { styles: globalStyles } = useGlobalStyles();
  const navigation = useNavigation();
  const route = useRoute();
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 350;
  const isTinyScreen = width < 320;
  
  // Get the selected tab from navigation params if provided
  const initialTab = (route.params as any)?.selectedTab || 'overview';
  const [selectedTab, setSelectedTab] = useState<'overview' | 'events' | 'rewards' | 'settings'>(initialTab);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(state.user?.avatar || null);
  const [editForm, setEditForm] = useState({
    name: state.user?.name || '',
    bio: state.user?.bio || '',
    city: state.user?.city || '',
  });
  
  // Update selected tab when navigation params change
  React.useEffect(() => {
    if ((route.params as any)?.selectedTab) {
      setSelectedTab((route.params as any).selectedTab);
    }
  }, [route.params]);

  const getSubscriptionInfo = () => {
    const tier = state.user?.subscription_tier || 'free';
    const tiers = {
      free: { name: 'Free', icon: '🌱', color: '#94a3b8' },
      mover: { name: 'Mover', icon: '💃', color: designSystem.colors.accent },
      groover: { name: 'Groover', icon: '🔥', color: designSystem.colors.primary },
      legend: { name: 'Legend', icon: '👑', color: '#ffd700' },
    };
    return tiers[tier] || tiers.free;
  };

  const getUserLevel = (xp: number) => {
    if (xp >= 10000) return { level: 'Legend', next: 'Max Level', progress: 100, color: designSystem.colors.primary };
    if (xp >= 2000) return { level: 'Flow Master', next: 'Legend', progress: (xp - 2000) / 8000 * 100, color: designSystem.colors.secondary };
    if (xp >= 500) return { level: 'Groover', next: 'Flow Master', progress: (xp - 500) / 1500 * 100, color: designSystem.colors.accent };
    if (xp >= 100) return { level: 'Mover', next: 'Groover', progress: (xp - 100) / 400 * 100, color: designSystem.colors.success };
    return { level: 'Beginner', next: 'Mover', progress: xp / 100 * 100, color: designSystem.colors.textSecondary };
  };

  const userLevelInfo = getUserLevel(state.user?.xp || 0);

  const handleSaveProfile = async () => {
    try {
      await updateProfile(editForm);
      setEditModalVisible(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            logout();
          }
        },
      ]
    );
  };

  const pickImage = async () => {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions to change your profile picture.');
      return;
    }

    // Open image picker
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      handleImageUpload(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    // Request permission
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera permissions to take a photo.');
      return;
    }

    // Open camera
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      handleImageUpload(result.assets[0].uri);
    }
  };

  const handleImageUpload = async (imageUri: string) => {
    setUploadingImage(true);
    try {
      // For now, just set the local image
      // In production, upload to Supabase
      setProfileImage(imageUri);
      
      // Update user context
      if (state.user) {
        await updateProfile({ ...state.user, avatar: imageUri });
      }
      
      // TODO: Upload to Supabase when connected
      // const avatarUrl = await profileService.uploadAvatar(state.user?.id || '', imageUri);
      // if (avatarUrl) {
      //   setProfileImage(avatarUrl);
      //   await updateProfile({ ...state.user, avatar: avatarUrl });
      // }
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error uploading image:', error);
      Alert.alert('Error', 'Failed to update profile picture');
    } finally {
      setUploadingImage(false);
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Change Profile Picture',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Library', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const renderProfileHeader = () => (
    <View style={styles.profileHeader}>
      <LinearGradient
        colors={['rgba(255, 110, 199, 0.2)', 'rgba(185, 103, 255, 0.2)']}
        style={styles.headerGradient}
      >
        <BlurView intensity={20} style={styles.headerContent}>
          <View style={styles.avatarContainer}>
            <TouchableOpacity onPress={showImageOptions} disabled={uploadingImage}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {state.user?.name?.charAt(0).toUpperCase() || 'D'}
                  </Text>
                </View>
              )}
              {uploadingImage && (
                <View style={styles.uploadingOverlay}>
                  <ActivityIndicator size="small" color="white" />
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.editAvatarButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                showImageOptions();
              }}
            >
              <Ionicons name="camera" size={16} color="white" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.profileInfo}>
            <View style={styles.nameSection}>
              <Text style={[globalStyles.h2, { color: theme.colors.text }]}>{state.user?.name || 'Dancer'}</Text>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => setEditModalVisible(true)}
              >
                <Ionicons name="create-outline" size={16} color={designSystem.colors.primary} />
              </TouchableOpacity>
            </View>
            
            {state.user?.bio && (
              <Text style={[globalStyles.text, { color: theme.colors.textSecondary, marginTop: 8 }]}>{state.user.bio}</Text>
            )}
            
            {state.user?.city && (
              <Text style={[globalStyles.textSmall, { color: theme.colors.textSecondary, marginTop: 4 }]}>📍 {state.user.city}</Text>
            )}
            
            <View style={styles.levelInfo}>
              <Text style={[globalStyles.h4, { color: userLevelInfo.color }]}>{userLevelInfo.level}</Text>
              <Text style={[globalStyles.caption, { color: theme.colors.textSecondary }]}>{state.user?.xp || 0} XP</Text>
            </View>
            
            <View style={styles.levelProgress}>
              <View style={styles.progressBar}>
                <View style={[
                  styles.progressFill, 
                  { width: `${userLevelInfo.progress}%`, backgroundColor: userLevelInfo.color }
                ]} />
              </View>
              <Text style={[globalStyles.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>
                Next: {userLevelInfo.next}
              </Text>
            </View>
          </View>
        </BlurView>
      </LinearGradient>
    </View>
  );

  const renderQuickStats = () => {
    const stats = [
      { 
        value: state.user?.xp || 0, 
        label: isTinyScreen ? 'XP' : 'Total XP',
        icon: '⭐'
      },
      { 
        value: state.user?.bonds?.length || 0, 
        label: isTinyScreen ? '🔗' : 'Bonds',
        icon: '🔗'
      },
      { 
        value: state.wallet.streak, 
        label: isTinyScreen ? '🔥' : (isSmallScreen ? 'Streak' : 'Day Streak'),
        icon: '🔥'
      },
      { 
        value: state.user?.achievements?.length || 0, 
        label: isTinyScreen ? '🏅' : 'Badges',
        icon: '🏅'
      },
    ];

    return (
      <ScrollView 
        horizontal={isSmallScreen}
        showsHorizontalScrollIndicator={false}
        style={styles.quickStats}
        contentContainerStyle={isSmallScreen ? styles.quickStatsScrollContent : null}
      >
        <View style={[
          styles.quickStatsInner,
          isSmallScreen && styles.quickStatsInnerSmall
        ]}>
          {stats.map((stat) => (
            <View key={stat.label} style={[
              styles.statCard,
              isSmallScreen && styles.statCardSmall
            ]}>
              {isTinyScreen && (
                <Text style={styles.statIcon}>{stat.icon}</Text>
              )}
              <Text 
                style={[globalStyles.h3, { color: theme.colors.text }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {stat.value.toLocaleString()}
              </Text>
              <Text 
                style={[globalStyles.caption, { color: theme.colors.textSecondary }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    );
  };

  const renderSubscriptionSection = () => {
    const subscriptionInfo = getSubscriptionInfo();
    return (
      <TouchableOpacity 
        style={styles.subscriptionSection}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          navigation.navigate('Subscription' as never);
        }}
      >
        <LinearGradient
          colors={[subscriptionInfo.color + '20', subscriptionInfo.color + '10']}
          style={styles.subscriptionGradient}
        >
          <View style={styles.subscriptionContent}>
            <View style={styles.subscriptionLeft}>
              <Text style={styles.subscriptionIcon}>{subscriptionInfo.icon}</Text>
              <View>
                <Text style={styles.subscriptionTier}>{subscriptionInfo.name} Member</Text>
                <Text style={styles.subscriptionSubtext}>
                  {subscriptionInfo.name === 'Free' ? 'Upgrade for more benefits' : 'Active subscription'}
                </Text>
              </View>
            </View>
            <View style={styles.subscriptionRight}>
              <Text style={styles.manageText}>Manage</Text>
              <Ionicons name="chevron-forward" size={16} color={designSystem.colors.primary} />
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderTabNavigation = () => (
    <View style={styles.tabNavigation}>
      {[
        { id: 'overview', label: 'Overview', icon: 'home' },
        { id: 'events', label: 'Events', icon: 'calendar' },
        { id: 'rewards', label: 'Rewards', icon: 'trophy' },
        { id: 'settings', label: 'Settings', icon: 'settings' },
      ].map((tab: any) => (
        <TouchableOpacity
          key={tab.id}
          style={[styles.tabButton, selectedTab === tab.id && styles.activeTabButton]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setSelectedTab(tab.id);
          }}
        >
          <Ionicons 
            name={tab.icon} 
            size={20} 
            color={selectedTab === tab.id ? designSystem.colors.primary : designSystem.colors.textSecondary} 
          />
          <Text style={[
            styles.tabButtonText,
            selectedTab === tab.id && styles.activeTabButtonText
          ]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverview = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityList}>
          {state.sessionHistory.slice(0, 5).map((session, index) => (
            <View key={session.id} style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <MaterialCommunityIcons name="music-note" size={16} color={designSystem.colors.primary} />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Dance Session</Text>
                <Text style={styles.activityDetails}>
                  {Math.floor(session.duration / 60)} min • +{session.danzEarned} $DANZ
                </Text>
              </View>
              <Text style={styles.activityTime}>
                {new Date(session.startTime).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Dance Styles</Text>
        <View style={styles.danceStyles}>
          {(state.user?.danceStyles || ['Hip-Hop', 'Contemporary', 'Salsa']).map((style) => (
            <View key={style} style={styles.styleChip}>
              <Text style={styles.styleChipText}>{style}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );

  const renderEvents = () => (
    <View style={styles.tabContent}>
      <View style={styles.eventsTabs}>
        <TouchableOpacity style={styles.eventsTab}>
          <Text style={styles.eventsTabText}>Upcoming (2)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.eventsTab}>
          <Text style={styles.eventsTabTextInactive}>Past (7)</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.eventsList}>
        {state.events.filter(e => e.isRegistered).slice(0, 3).map((event) => (
          <TouchableOpacity key={event.id} style={styles.eventCard}>
            <View style={styles.eventCardImage}>
              <MaterialCommunityIcons name="music-note" size={24} color={designSystem.colors.primary} />
            </View>
            <View style={styles.eventCardContent}>
              <Text style={styles.eventCardTitle}>{event.title}</Text>
              <Text style={styles.eventCardDetails}>
                📅 {event.date} • ⏰ {event.time}
              </Text>
              <Text style={styles.eventCardLocation}>📍 {event.location}</Text>
            </View>
            <View style={styles.eventCardBadge}>
              <Text style={styles.eventCardBadgeText}>Registered</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderRewards = () => (
    <View style={styles.tabContent}>
      <View style={styles.achievementCard}>
        <View style={styles.achievementHeader}>
          <Text style={styles.achievementTitle}>Your Achievements</Text>
          <MaterialCommunityIcons name="trophy" size={24} color={designSystem.colors.primary} />
        </View>
        <View style={styles.achievementStats}>
          <View style={styles.achievementStat}>
            <Text style={styles.achievementStatValue}>{state.user?.achievements?.length || 0}</Text>
            <Text style={styles.achievementStatLabel}>Unlocked</Text>
          </View>
          <View style={styles.achievementStat}>
            <Text style={styles.achievementStatValue}>{state.user?.xp || 0}</Text>
            <Text style={styles.achievementStatLabel}>Total XP</Text>
          </View>
          <View style={styles.achievementStat}>
            <Text style={styles.achievementStatValue}>{state.wallet?.streak || 0}</Text>
            <Text style={styles.achievementStatLabel}>Day Streak</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Achievements</Text>
        <View style={styles.achievementsList}>
          {(state.user?.achievements || []).concat([
            { id: 'welcome', title: '🌱 First Dance', description: 'Completed your first session', category: 'movement' },
            { id: 'streak', title: '🔥 7-Day Streak', description: 'Danced for 7 days straight', category: 'consistency' },
          ]).map((achievement: any) => (
            <View key={achievement.id} style={styles.achievementItem}>
              <Text style={styles.achievementIcon}>{achievement.title.split(' ')[0]}</Text>
              <View style={styles.achievementContent}>
                <Text style={styles.achievementItemTitle}>{achievement.title.substring(2)}</Text>
                <Text style={styles.achievementDescription}>{achievement.description}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );

  const renderSettings = () => (
    <View style={styles.tabContent}>
      <View style={styles.settingsSection}>
        <Text style={[globalStyles.h5, { color: theme.colors.text, marginBottom: 12 }]}>Account</Text>
        <TouchableOpacity style={styles.settingsItem}>
          <Ionicons name="person-outline" size={20} color={designSystem.colors.text} />
          <Text style={[globalStyles.text, { color: theme.colors.text }]}>Edit Profile</Text>
          <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.settingsItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            navigation.navigate('Subscription' as never);
          }}
        >
          <Ionicons name="card-outline" size={20} color={designSystem.colors.text} />
          <Text style={[globalStyles.text, { color: theme.colors.text }]}>Subscription & Billing</Text>
          <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingsItem} onPress={() => navigation.navigate('NotificationSettings')}>
          <Ionicons name="notifications-outline" size={20} color={designSystem.colors.text} />
          <Text style={[globalStyles.text, { color: theme.colors.text }]}>Notification Settings</Text>
          <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingsItem} onPress={() => navigation.navigate('Wallet')}>
          <Ionicons name="wallet-outline" size={20} color={designSystem.colors.text} />
          <Text style={[globalStyles.text, { color: theme.colors.text }]}>Wallet Settings</Text>
          <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.settingsSection}>
        <Text style={[globalStyles.h5, { color: theme.colors.text, marginBottom: 12 }]}>Appearance</Text>
        <TouchableOpacity 
          style={styles.settingsItem}
          onPress={() => setThemeModalVisible(true)}
        >
          <Ionicons name="color-palette-outline" size={20} color={designSystem.colors.text} />
          <Text style={[globalStyles.text, { color: theme.colors.text }]}>Theme</Text>
          <View style={styles.settingsItemRight}>
            <Text style={styles.settingsItemValue}>{availableThemes[themeName].displayName}</Text>
            <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.settingsItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            startThemePreview();
          }}
        >
          <Ionicons name="brush-outline" size={20} color={designSystem.colors.text} />
          <Text style={[globalStyles.text, { color: theme.colors.text }]}>Try Out Themes</Text>
          <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.settingsSection}>
        <Text style={[globalStyles.h5, { color: theme.colors.text, marginBottom: 12 }]}>Accessibility</Text>
        <TouchableOpacity 
          style={styles.settingsItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            navigation.navigate('AccessibilitySettings' as never);
          }}
        >
          <Ionicons name="accessibility-outline" size={20} color={designSystem.colors.text} />
          <Text style={[globalStyles.text, { color: theme.colors.text }]}>Text Size & Display</Text>
          <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.settingsSection}>
        <Text style={[globalStyles.h5, { color: theme.colors.text, marginBottom: 12 }]}>Preferences</Text>
        <TouchableOpacity 
          style={styles.settingsItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            Alert.alert('Notifications', 'Notification settings coming soon!');
          }}
        >
          <Ionicons name="notifications-outline" size={20} color={designSystem.colors.text} />
          <Text style={[globalStyles.text, { color: theme.colors.text }]}>Notifications</Text>
          <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.settingsItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            Alert.alert('Location', 'Location settings coming soon!');
          }}
        >
          <Ionicons name="location-outline" size={20} color={designSystem.colors.text} />
          <Text style={[globalStyles.text, { color: theme.colors.text }]}>Location</Text>
          <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.settingsSection}>
        <Text style={[globalStyles.h5, { color: theme.colors.text, marginBottom: 12 }]}>Support</Text>
        <TouchableOpacity 
          style={styles.settingsItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            Alert.alert(
              'Help & FAQ',
              'Common questions:\n\n• How do I earn $DANZ?\nDance with the app open to earn tokens!\n\n• What is a Dance Bond?\nConnect with other dancers to share the flow!\n\n• How do challenges work?\nComplete daily challenges for bonus rewards!'
            );
          }}
        >
          <Ionicons name="help-circle-outline" size={20} color={designSystem.colors.text} />
          <Text style={[globalStyles.text, { color: theme.colors.text }]}>Help & FAQ</Text>
          <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.settingsItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            Alert.alert(
              'Privacy Policy',
              'Your privacy is important to us. We collect minimal data to provide the best dance experience while keeping your information secure.',
              [{ text: 'OK' }]
            );
          }}
        >
          <Ionicons name="shield-outline" size={20} color={designSystem.colors.text} />
          <Text style={[globalStyles.text, { color: theme.colors.text }]}>Privacy Policy</Text>
          <Ionicons name="chevron-forward" size={16} color={designSystem.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.signOutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={designSystem.colors.primary} />
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );

  const renderEditModal = () => (
    <Modal
      visible={editModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setEditModalVisible(false)}
    >
      <LinearGradient colors={[designSystem.colors.background, designSystem.colors.surface]} style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setEditModalVisible(false)}>
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Edit Profile</Text>
          <TouchableOpacity onPress={handleSaveProfile}>
            <Text style={styles.modalSaveText}>Save</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Name</Text>
            <TextInput
              style={styles.textInput}
              value={editForm.name}
              onChangeText={(text) => setEditForm(prev => ({ ...prev, name: text }))}
              placeholder="Enter your name"
              placeholderTextColor={designSystem.colors.textSecondary}
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Bio</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={editForm.bio}
              onChangeText={(text) => setEditForm(prev => ({ ...prev, bio: text }))}
              placeholder="Tell us about your dance journey"
              placeholderTextColor={designSystem.colors.textSecondary}
              multiline
              numberOfLines={4}
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Location</Text>
            <TextInput
              style={styles.textInput}
              value={editForm.city}
              onChangeText={(text) => setEditForm(prev => ({ ...prev, city: text }))}
              placeholder="City, Country"
              placeholderTextColor={designSystem.colors.textSecondary}
            />
          </View>
        </ScrollView>
      </LinearGradient>
    </Modal>
  );

  const renderThemeModal = () => (
    <Modal
      visible={themeModalVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setThemeModalVisible(false)}
    >
      <LinearGradient colors={[theme.colors.background, theme.colors.surface]} style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setThemeModalVisible(false)}>
            <Text style={[styles.modalCancelText, { color: theme.colors.textSecondary }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Choose Theme</Text>
          <View style={{ width: 50 }} />
        </View>
        
        <ScrollView style={styles.modalContent}>
          {Object.entries(availableThemes).map(([key, themeOption]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.themeOption,
                { backgroundColor: themeOption.colors.surface },
                themeName === key && { borderColor: themeOption.colors.primary, borderWidth: 2 }
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setTheme(key as any);
                setThemeModalVisible(false);
              }}
            >
              <View style={styles.themeOptionContent}>
                <View style={styles.themePreviewColors}>
                  <View style={[styles.themeColor, { backgroundColor: themeOption.colors.primary }]} />
                  <View style={[styles.themeColor, { backgroundColor: themeOption.colors.secondary }]} />
                  <View style={[styles.themeColor, { backgroundColor: themeOption.colors.accent }]} />
                </View>
                <View style={styles.themeOptionInfo}>
                  <Text style={[styles.themeOptionName, { color: themeOption.colors.text }]}>
                    {themeOption.displayName}
                  </Text>
                  <Text style={[styles.themeOptionDescription, { color: themeOption.colors.textSecondary }]}>
                    {themeOption.isDark ? 'Dark theme' : 'Light theme'}
                  </Text>
                </View>
                {themeName === key && (
                  <Ionicons name="checkmark-circle" size={24} color={themeOption.colors.primary} />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </LinearGradient>
    </Modal>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background} />
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderProfileHeader()}
        {renderQuickStats()}
        {renderSubscriptionSection()}
        {renderTabNavigation()}
        
        {selectedTab === 'overview' && renderOverview()}
        {selectedTab === 'events' && renderEvents()}
        {selectedTab === 'rewards' && renderRewards()}
        {selectedTab === 'settings' && renderSettings()}
        
        <View style={styles.bottomSpacer} />
      </ScrollView>
      
      {renderEditModal()}
      {renderThemeModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  profileHeader: {
    marginHorizontal: 24,
    marginTop: 24,
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
  },
  headerGradient: {
    padding: 2,
  },
  headerContent: {
    padding: 24,
    borderRadius: 18,
    overflow: 'hidden',
  },
  avatarContainer: {
    alignSelf: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: designSystem.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: designSystem.colors.primary,
  },
  avatarText: {
    fontSize: 32,
    color: 'white',
    fontWeight: 'bold',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: designSystem.colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    alignItems: 'center',
  },
  nameSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginRight: 8,
  },
  editButton: {
    padding: 4,
  },
  profileBio: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 22,
  },
  profileLocation: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginBottom: 16,
  },
  levelInfo: {
    alignItems: 'center',
    marginBottom: 12,
  },
  levelText: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.primary,
  },
  levelSubtext: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  levelProgress: {
    width: '100%',
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  quickStats: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  quickStatsScrollContent: {
    paddingRight: 24,
  },
  quickStatsInner: {
    flexDirection: 'row',
    gap: 12,
  },
  quickStatsInnerSmall: {
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    minWidth: 70,
  },
  statCardSmall: {
    minWidth: 80,
    flex: 0,
    padding: 12,
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  subscriptionSection: {
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  subscriptionGradient: {
    padding: 2,
  },
  subscriptionContent: {
    backgroundColor: designSystem.colors.background,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subscriptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  subscriptionIcon: {
    fontSize: 32,
  },
  subscriptionTier: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  subscriptionSubtext: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  subscriptionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  manageText: {
    fontSize: 14,
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  tabNavigation: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    gap: 6,
  },
  activeTabButton: {
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
  },
  tabButtonText: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  activeTabButtonText: {
    color: designSystem.colors.primary,
  },
  tabContent: {
    paddingHorizontal: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 16,
  },
  activityList: {
    gap: 12,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  activityDetails: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  activityTime: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  danceStyles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  styleChip: {
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  styleChipText: {
    fontSize: 12,
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  eventsTabs: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  eventsTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 16,
  },
  eventsTabText: {
    fontSize: 16,
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  eventsTabTextInactive: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  eventsList: {
    gap: 12,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
  },
  eventCardImage: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  eventCardContent: {
    flex: 1,
  },
  eventCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  eventCardDetails: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginBottom: 2,
  },
  eventCardLocation: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
  },
  eventCardBadge: {
    backgroundColor: designSystem.colors.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  eventCardBadgeText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
  },
  walletCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    alignItems: 'center',
  },
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  walletTitle: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    marginBottom: 8,
  },
  walletBalance: {
    fontSize: 32,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    marginBottom: 16,
  },
  walletStats: {
    flexDirection: 'row',
    gap: 32,
  },
  walletStat: {
    alignItems: 'center',
  },
  walletStatLabel: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginBottom: 4,
  },
  walletStatValue: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.primary,
  },
  achievementsList: {
    gap: 12,
  },
  achievementCard: {
    backgroundColor: 'rgba(185, 103, 255, 0.1)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(185, 103, 255, 0.2)',
  },
  achievementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  achievementStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  achievementStat: {
    alignItems: 'center',
  },
  achievementStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: designSystem.colors.text,
  },
  achievementStatLabel: {
    fontSize: 12,
    color: designSystem.colors.textSecondary,
    marginTop: 4,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
  },
  achievementIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: designSystem.colors.text,
  },
  achievementItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  achievementDescription: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    marginTop: 2,
  },
  settingsSection: {
    marginBottom: 32,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  settingsItemText: {
    flex: 1,
    fontSize: 16,
    color: designSystem.colors.text,
    marginLeft: 12,
  },
  settingsItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingsItemValue: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    gap: 8,
  },
  signOutText: {
    fontSize: 16,
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  modalCancelText: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  modalSaveText: {
    fontSize: 16,
    color: designSystem.colors.primary,
    fontWeight: '600',
  },
  modalContent: {
    paddingHorizontal: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: designSystem.colors.text,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: designSystem.colors.text,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  bottomSpacer: {
    height: 100,
  },
  themeOption: {
    marginHorizontal: 24,
    marginBottom: 12,
    borderRadius: 16,
    padding: 16,
  },
  themeOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  themePreviewColors: {
    flexDirection: 'row',
    gap: 4,
    marginRight: 16,
  },
  themeColor: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  themeOptionInfo: {
    flex: 1,
  },
  themeOptionName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  themeOptionDescription: {
    fontSize: 13,
  },
});