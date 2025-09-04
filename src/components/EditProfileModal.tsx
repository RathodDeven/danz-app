import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { hs, vs, fs, ms } from '../utils/responsive';
import { userAPI } from '../services/api';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  user: any;
  onSave: (updatedData: any) => void;
}

const DANCE_STYLES = [
  'Hip-Hop', 'Contemporary', 'Ballet', 'Jazz', 'Salsa', 'Bachata',
  'Breaking', 'Popping', 'Locking', 'House', 'Afrobeat', 'K-Pop',
  'Ballroom', 'Tango', 'Swing', 'Tap', 'Modern', 'Lyrical'
];

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Professional'];

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  visible,
  onClose,
  user,
  onSave,
}) => {
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 350;
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    website: user?.website || '',
    instagram: user?.instagram || '',
    tiktok: user?.tiktok || '',
    youtube: user?.youtube || '',
    avatar: user?.avatar || null,
    coverImage: user?.coverImage || null,
    danceStyles: user?.danceStyles || [],
    skillLevel: user?.skillLevel || 'Intermediate',
    age: user?.age || '',
    pronouns: user?.pronouns || '',
    isPublic: user?.isPublic !== false,
    allowMessages: user?.allowMessages !== false,
    showLocation: user?.showLocation !== false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [selectedSection, setSelectedSection] = useState('basic');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    // Check if form has changes
    const changed = JSON.stringify(formData) !== JSON.stringify({
      name: user?.name || '',
      bio: user?.bio || '',
      location: user?.location || '',
      website: user?.website || '',
      instagram: user?.instagram || '',
      tiktok: user?.tiktok || '',
      youtube: user?.youtube || '',
      avatar: user?.avatar || null,
      coverImage: user?.coverImage || null,
      danceStyles: user?.danceStyles || [],
      skillLevel: user?.skillLevel || 'Intermediate',
      age: user?.age || '',
      pronouns: user?.pronouns || '',
      isPublic: user?.isPublic !== false,
      allowMessages: user?.allowMessages !== false,
      showLocation: user?.showLocation !== false,
    });
    setHasChanges(changed);
  }, [formData, user]);

  const pickImage = async (type: 'avatar' | 'cover') => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: type === 'avatar' ? [1, 1] : [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      
      // Update form data immediately for UI feedback
      setFormData(prev => ({
        ...prev,
        [type === 'avatar' ? 'avatar' : 'coverImage']: imageUri,
      }));
      
      // Upload avatar if user is authenticated
      try {
        if (user?.id && type === 'avatar') {
          // For now, just use the local URI
          // TODO: Implement image upload endpoint
          const uploadedUrl = imageUri;
          if (uploadedUrl) {
            setFormData(prev => ({
              ...prev,
              avatar: uploadedUrl,
            }));
          }
        }
      } catch (error) {
        console.error('Error uploading image:', error);
      }
      
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const takePhoto = async (type: 'avatar' | 'cover') => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: type === 'avatar' ? [1, 1] : [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      
      // Update form data immediately for UI feedback
      setFormData(prev => ({
        ...prev,
        [type === 'avatar' ? 'avatar' : 'coverImage']: imageUri,
      }));
      
      // Upload avatar if user is authenticated  
      try {
        if (user?.id && type === 'avatar') {
          // For now, just use the local URI
          // TODO: Implement image upload endpoint
          const uploadedUrl = imageUri;
          if (uploadedUrl) {
            setFormData(prev => ({
              ...prev,
              avatar: uploadedUrl,
            }));
          }
        }
      } catch (error) {
        console.error('Error uploading image:', error);
      }
      
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const toggleDanceStyle = (style: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFormData(prev => ({
      ...prev,
      danceStyles: prev.danceStyles.includes(style)
        ? prev.danceStyles.filter((s: string) => s !== style)
        : [...prev.danceStyles, style],
    }));
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Required Field', 'Please enter your name');
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      // Update profile using API
      if (user?.id) {
        // Prepare the profile update data matching our backend schema
        const profileUpdates = {
          display_name: formData.name,
          bio: formData.bio,
          location: formData.location,
          city: formData.location, // Using location as city for now
          website: formData.website,
          instagram: formData.instagram,
          tiktok: formData.tiktok,
          youtube: formData.youtube,
          avatar_url: formData.avatar,
          cover_image_url: formData.coverImage,
          dance_styles: formData.danceStyles,
          skill_level: formData.skillLevel,
          age: formData.age ? parseInt(formData.age) : undefined,
          pronouns: formData.pronouns,
          is_public: formData.isPublic,
          allow_messages: formData.allowMessages,
          show_location: formData.showLocation,
        };

        // Remove undefined values
        Object.keys(profileUpdates).forEach(key => {
          if (profileUpdates[key as keyof typeof profileUpdates] === undefined) {
            delete profileUpdates[key as keyof typeof profileUpdates];
          }
        });

        // Update profile via API
        const result = await userAPI.updateProfile(profileUpdates);
        
        if (result.user) {
          // Update local state with the new data
          onSave({
            ...formData,
            id: user.id,
          });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          onClose();
        } else {
          throw new Error('Failed to update profile');
        }
      } else {
        // If no user id, just update local state
        onSave(formData);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onClose();
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      Alert.alert(
        'Discard Changes?',
        'You have unsaved changes. Are you sure you want to discard them?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { 
            text: 'Discard', 
            style: 'destructive',
            onPress: onClose
          },
        ]
      );
    } else {
      onClose();
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
      
      <Text style={styles.headerTitle}>Edit Profile</Text>
      
      <TouchableOpacity 
        onPress={handleSave} 
        style={styles.headerButton}
        disabled={isLoading || !hasChanges}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#FF1493" />
        ) : (
          <Text style={[
            styles.saveText,
            (!hasChanges) && styles.saveTextDisabled
          ]}>
            Save
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderSectionTabs = () => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={styles.sectionTabs}
      contentContainerStyle={styles.sectionTabsContent}
    >
      {['basic', 'dance', 'social', 'privacy'].map((section) => (
        <TouchableOpacity
          key={section}
          onPress={() => setSelectedSection(section)}
          style={[
            styles.sectionTab,
            selectedSection === section && styles.sectionTabActive
          ]}
        >
          <Text style={[
            styles.sectionTabText,
            selectedSection === section && styles.sectionTabTextActive
          ]}>
            {section.charAt(0).toUpperCase() + section.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderBasicSection = () => (
    <View style={styles.section}>
      {/* Profile & Cover Photos */}
      <View style={styles.photoSection}>
        <View style={styles.coverImageContainer}>
          {formData.coverImage ? (
            <Image source={{ uri: formData.coverImage }} style={styles.coverImage} />
          ) : (
            <LinearGradient
              colors={['#FF6B6B', '#B967FF']}
              style={styles.coverImagePlaceholder}
            >
              <MaterialCommunityIcons name="image-plus" size={32} color="rgba(255,255,255,0.5)" />
            </LinearGradient>
          )}
          
          <TouchableOpacity 
            style={styles.coverImageButton}
            onPress={() => {
              Alert.alert(
                'Change Cover Photo',
                'Choose an option',
                [
                  { text: 'Take Photo', onPress: () => takePhoto('cover') },
                  { text: 'Choose from Library', onPress: () => pickImage('cover') },
                  { text: 'Cancel', style: 'cancel' }
                ]
              );
            }}
          >
            <Ionicons name="camera" size={20} color="white" />
          </TouchableOpacity>

          <View style={styles.avatarOverlay}>
            <TouchableOpacity 
              onPress={() => {
                Alert.alert(
                  'Change Profile Photo',
                  'Choose an option',
                  [
                    { text: 'Take Photo', onPress: () => takePhoto('avatar') },
                    { text: 'Choose from Library', onPress: () => pickImage('avatar') },
                    { text: 'Cancel', style: 'cancel' }
                  ]
                );
              }}
            >
              {formData.avatar && typeof formData.avatar === 'string' && formData.avatar.startsWith('file') ? (
                <Image source={{ uri: formData.avatar }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarInitial}>
                    {formData.name?.charAt(0)?.toUpperCase() || 'D'}
                  </Text>
                </View>
              )}
              <View style={styles.avatarEditBadge}>
                <Ionicons name="camera" size={14} color="white" />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Basic Info Fields */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Name *</Text>
        <TextInput
          style={styles.input}
          value={formData.name}
          onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
          placeholder="Your name"
          placeholderTextColor="rgba(255,255,255,0.3)"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Bio</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.bio}
          onChangeText={(text) => setFormData(prev => ({ ...prev, bio: text }))}
          placeholder="Tell us about your dance journey..."
          placeholderTextColor="rgba(255,255,255,0.3)"
          multiline
          numberOfLines={4}
          maxLength={300}
        />
        <Text style={styles.charCount}>
          {formData.bio.length}/300
        </Text>
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.inputLabel}>Age</Text>
          <TextInput
            style={styles.input}
            value={formData.age}
            onChangeText={(text) => setFormData(prev => ({ ...prev, age: text }))}
            placeholder="Optional"
            placeholderTextColor="rgba(255,255,255,0.3)"
            keyboardType="numeric"
          />
        </View>

        <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
          <Text style={styles.inputLabel}>Pronouns</Text>
          <TextInput
            style={styles.input}
            value={formData.pronouns}
            onChangeText={(text) => setFormData(prev => ({ ...prev, pronouns: text }))}
            placeholder="he/him, she/her, they/them"
            placeholderTextColor="rgba(255,255,255,0.3)"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Location</Text>
        <TextInput
          style={styles.input}
          value={formData.location}
          onChangeText={(text) => setFormData(prev => ({ ...prev, location: text }))}
          placeholder="City, Country"
          placeholderTextColor="rgba(255,255,255,0.3)"
        />
      </View>
    </View>
  );

  const renderDanceSection = () => (
    <View style={styles.section}>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Skill Level</Text>
        <View style={styles.skillLevels}>
          {SKILL_LEVELS.map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.skillLevel,
                formData.skillLevel === level && styles.skillLevelActive
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setFormData(prev => ({ ...prev, skillLevel: level }));
              }}
            >
              <Text style={[
                styles.skillLevelText,
                formData.skillLevel === level && styles.skillLevelTextActive
              ]}>
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Dance Styles</Text>
        <Text style={styles.inputHint}>Select all that apply</Text>
        <View style={styles.danceStyles}>
          {DANCE_STYLES.map((style) => (
            <TouchableOpacity
              key={style}
              style={[
                styles.danceStyle,
                formData.danceStyles.includes(style) && styles.danceStyleActive
              ]}
              onPress={() => toggleDanceStyle(style)}
            >
              <Text style={[
                styles.danceStyleText,
                formData.danceStyles.includes(style) && styles.danceStyleTextActive
              ]}>
                {style}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderSocialSection = () => (
    <View style={styles.section}>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>
          <FontAwesome5 name="globe" size={14} color="rgba(255,255,255,0.6)" /> Website
        </Text>
        <TextInput
          style={styles.input}
          value={formData.website}
          onChangeText={(text) => setFormData(prev => ({ ...prev, website: text }))}
          placeholder="https://yourwebsite.com"
          placeholderTextColor="rgba(255,255,255,0.3)"
          autoCapitalize="none"
          keyboardType="url"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>
          <FontAwesome5 name="instagram" size={14} color="#E4405F" /> Instagram
        </Text>
        <TextInput
          style={styles.input}
          value={formData.instagram}
          onChangeText={(text) => setFormData(prev => ({ ...prev, instagram: text }))}
          placeholder="@username"
          placeholderTextColor="rgba(255,255,255,0.3)"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>
          <FontAwesome5 name="tiktok" size={14} color="#000" /> TikTok
        </Text>
        <TextInput
          style={styles.input}
          value={formData.tiktok}
          onChangeText={(text) => setFormData(prev => ({ ...prev, tiktok: text }))}
          placeholder="@username"
          placeholderTextColor="rgba(255,255,255,0.3)"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>
          <FontAwesome5 name="youtube" size={14} color="#FF0000" /> YouTube
        </Text>
        <TextInput
          style={styles.input}
          value={formData.youtube}
          onChangeText={(text) => setFormData(prev => ({ ...prev, youtube: text }))}
          placeholder="Channel URL or @handle"
          placeholderTextColor="rgba(255,255,255,0.3)"
          autoCapitalize="none"
        />
      </View>
    </View>
  );

  const renderPrivacySection = () => (
    <View style={styles.section}>
      <TouchableOpacity 
        style={styles.privacyOption}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setFormData(prev => ({ ...prev, isPublic: !prev.isPublic }));
        }}
      >
        <View style={styles.privacyOptionLeft}>
          <MaterialCommunityIcons 
            name={formData.isPublic ? "earth" : "lock"} 
            size={24} 
            color="rgba(255,255,255,0.8)" 
          />
          <View style={styles.privacyOptionText}>
            <Text style={styles.privacyOptionTitle}>Public Profile</Text>
            <Text style={styles.privacyOptionDesc}>
              Anyone can see your profile and dance videos
            </Text>
          </View>
        </View>
        <View style={[styles.toggle, formData.isPublic && styles.toggleActive]}>
          <View style={[styles.toggleThumb, formData.isPublic && styles.toggleThumbActive]} />
        </View>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.privacyOption}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setFormData(prev => ({ ...prev, allowMessages: !prev.allowMessages }));
        }}
      >
        <View style={styles.privacyOptionLeft}>
          <MaterialCommunityIcons 
            name="message-text" 
            size={24} 
            color="rgba(255,255,255,0.8)" 
          />
          <View style={styles.privacyOptionText}>
            <Text style={styles.privacyOptionTitle}>Allow Messages</Text>
            <Text style={styles.privacyOptionDesc}>
              Other dancers can send you direct messages
            </Text>
          </View>
        </View>
        <View style={[styles.toggle, formData.allowMessages && styles.toggleActive]}>
          <View style={[styles.toggleThumb, formData.allowMessages && styles.toggleThumbActive]} />
        </View>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.privacyOption}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setFormData(prev => ({ ...prev, showLocation: !prev.showLocation }));
        }}
      >
        <View style={styles.privacyOptionLeft}>
          <MaterialCommunityIcons 
            name="map-marker" 
            size={24} 
            color="rgba(255,255,255,0.8)" 
          />
          <View style={styles.privacyOptionText}>
            <Text style={styles.privacyOptionTitle}>Show Location</Text>
            <Text style={styles.privacyOptionDesc}>
              Display your city on your profile
            </Text>
          </View>
        </View>
        <View style={[styles.toggle, formData.showLocation && styles.toggleActive]}>
          <View style={[styles.toggleThumb, formData.showLocation && styles.toggleThumbActive]} />
        </View>
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleCancel}
    >
      <View style={styles.container}>
        <LinearGradient
          colors={['#1A0033', '#2D1B69', '#0A0033']}
          style={styles.gradientBackground}
        >
          <SafeAreaView style={styles.safeArea} edges={['top']}>
            {renderHeader()}
            {renderSectionTabs()}
            
            <KeyboardAvoidingView 
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.content}
              keyboardVerticalOffset={0}
            >
              <ScrollView 
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {selectedSection === 'basic' && renderBasicSection()}
                {selectedSection === 'dance' && renderDanceSection()}
                {selectedSection === 'social' && renderSocialSection()}
                {selectedSection === 'privacy' && renderPrivacySection()}
                
                <View style={styles.bottomSpacer} />
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </LinearGradient>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A0033',
  },
  gradientBackground: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: hs(20),
    paddingVertical: vs(12),
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  headerButton: {
    minWidth: hs(60),
  },
  cancelText: {
    fontSize: fs(16),
    color: 'rgba(255,255,255,0.8)',
  },
  headerTitle: {
    fontSize: fs(18),
    fontWeight: '700',
    color: 'white',
  },
  saveText: {
    fontSize: fs(16),
    color: '#FF1493',
    fontWeight: '600',
  },
  saveTextDisabled: {
    color: 'rgba(255,255,255,0.3)',
  },
  sectionTabs: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  sectionTabsContent: {
    paddingHorizontal: hs(20),
    gap: hs(24),
  },
  sectionTab: {
    paddingVertical: vs(12),
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  sectionTabActive: {
    borderBottomColor: '#FF1493',
  },
  sectionTabText: {
    fontSize: fs(15),
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '500',
  },
  sectionTabTextActive: {
    color: 'white',
  },
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: vs(20),
  },
  section: {
    padding: hs(20),
  },
  photoSection: {
    marginBottom: vs(24),
  },
  coverImageContainer: {
    height: vs(150),
    borderRadius: ms(16),
    overflow: 'hidden',
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverImageButton: {
    position: 'absolute',
    top: ms(12),
    right: ms(12),
    width: ms(36),
    height: ms(36),
    borderRadius: ms(18),
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarOverlay: {
    position: 'absolute',
    bottom: ms(-40),
    left: hs(20),
  },
  avatarImage: {
    width: ms(80),
    height: ms(80),
    borderRadius: ms(40),
    borderWidth: 3,
    borderColor: '#1A0033',
  },
  avatarPlaceholder: {
    width: ms(80),
    height: ms(80),
    borderRadius: ms(40),
    backgroundColor: 'rgba(185,103,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#1A0033',
  },
  avatarInitial: {
    fontSize: fs(32),
    fontWeight: '700',
    color: 'white',
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: ms(28),
    height: ms(28),
    borderRadius: ms(14),
    backgroundColor: '#FF1493',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1A0033',
  },
  inputGroup: {
    marginBottom: vs(20),
  },
  inputLabel: {
    fontSize: fs(14),
    color: 'rgba(255,255,255,0.6)',
    marginBottom: vs(8),
    fontWeight: '500',
  },
  inputHint: {
    fontSize: fs(12),
    color: 'rgba(255,255,255,0.4)',
    marginBottom: vs(8),
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: ms(12),
    paddingHorizontal: hs(16),
    paddingVertical: vs(14),
    fontSize: fs(16),
    color: 'white',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  textArea: {
    minHeight: vs(100),
    textAlignVertical: 'top',
    paddingTop: vs(14),
  },
  charCount: {
    fontSize: fs(12),
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'right',
    marginTop: vs(4),
  },
  row: {
    flexDirection: 'row',
  },
  skillLevels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: hs(8),
  },
  skillLevel: {
    paddingHorizontal: hs(16),
    paddingVertical: vs(10),
    borderRadius: ms(20),
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  skillLevelActive: {
    backgroundColor: 'rgba(255,20,147,0.2)',
    borderColor: '#FF1493',
  },
  skillLevelText: {
    fontSize: fs(14),
    color: 'rgba(255,255,255,0.6)',
  },
  skillLevelTextActive: {
    color: 'white',
    fontWeight: '600',
  },
  danceStyles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: hs(8),
  },
  danceStyle: {
    paddingHorizontal: hs(14),
    paddingVertical: vs(8),
    borderRadius: ms(16),
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  danceStyleActive: {
    backgroundColor: 'rgba(185,103,255,0.2)',
    borderColor: '#B967FF',
  },
  danceStyleText: {
    fontSize: fs(13),
    color: 'rgba(255,255,255,0.6)',
  },
  danceStyleTextActive: {
    color: 'white',
    fontWeight: '500',
  },
  privacyOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: vs(16),
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  privacyOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  privacyOptionText: {
    marginLeft: hs(16),
    flex: 1,
  },
  privacyOptionTitle: {
    fontSize: fs(16),
    color: 'white',
    fontWeight: '500',
  },
  privacyOptionDesc: {
    fontSize: fs(12),
    color: 'rgba(255,255,255,0.4)',
    marginTop: vs(2),
  },
  toggle: {
    width: hs(48),
    height: vs(28),
    borderRadius: ms(14),
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 2,
  },
  toggleActive: {
    backgroundColor: 'rgba(255,20,147,0.3)',
  },
  toggleThumb: {
    width: ms(24),
    height: ms(24),
    borderRadius: ms(12),
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  toggleThumbActive: {
    backgroundColor: '#FF1493',
    transform: [{ translateX: hs(20) }],
  },
  bottomSpacer: {
    height: vs(40),
  },
});