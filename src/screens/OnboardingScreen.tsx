import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../contexts/AppContext';
import { designSystem } from '../styles/designSystem';

interface OnboardingScreenProps {
  navigation: any;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ navigation }) => {
  const { completeOnboarding } = useApp();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    roles: [] as string[],
    name: '',
    city: '',
    danceStyles: [] as string[],
    bio: '',
  });

  const roles = [
    { id: 'dancer', emoji: '🕺', title: "I'm a Dancer", description: 'I love to move and groove' },
    { id: 'facilitator', emoji: '🎤', title: "I'm a Facilitator", description: 'I guide dance experiences' },
    { id: 'venue', emoji: '🏠', title: "I'm a Venue", description: 'I host dance events' },
    { id: 'organizer', emoji: '🌍', title: "I'm an Organizer", description: 'I create dance communities' },
  ];

  const danceStyles = [
    '💃 Salsa', '🕺 Hip-Hop', '🌊 Ecstatic Dance', '💫 Contemporary',
    '🔥 Bachata', '⚡ House', '🎭 Ballroom', '🌀 Contact Improv',
    '🏃 Zumba', '🧘 Movement Meditation', '🎪 Swing', '🌟 Afrobeat'
  ];

  const toggleRole = (roleId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFormData(prev => ({
      ...prev,
      roles: prev.roles.includes(roleId)
        ? prev.roles.filter(r => r !== roleId)
        : [...prev.roles, roleId]
    }));
  };

  const toggleDanceStyle = (style: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFormData(prev => ({
      ...prev,
      danceStyles: prev.danceStyles.includes(style)
        ? prev.danceStyles.filter(s => s !== style)
        : [...prev.danceStyles, style]
    }));
  };

  const nextStep = () => {
    if (currentStep === 1 && formData.roles.length === 0) {
      Alert.alert('Please select at least one role', 'This helps us customize your experience');
      return;
    }
    
    if (currentStep === 2 && !formData.name.trim()) {
      Alert.alert('Please enter your name', 'How should the community know you?');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCurrentStep(prev => prev + 1);
  };

  const previousStep = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentStep(prev => prev - 1);
  };

  const completeOnboardingFlow = async () => {
    try {
      await completeOnboarding({
        role: formData.roles[0] as any, // Primary role
        city: formData.city,
        bio: formData.bio,
        danceStyles: formData.danceStyles,
      });
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace('MainTabs');
    } catch (error) {
      Alert.alert('Error', 'Failed to complete onboarding. Please try again.');
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Choose Your Vibe ✨</Text>
      <Text style={styles.stepSubtitle}>What brings you to the dance floor? (Select all that apply)</Text>
      
      <View style={styles.rolesContainer}>
        {roles.map((role) => (
          <TouchableOpacity
            key={role.id}
            style={[
              styles.roleCard,
              formData.roles.includes(role.id) && styles.roleCardSelected
            ]}
            onPress={() => toggleRole(role.id)}
          >
            <Text style={styles.roleEmoji}>{role.emoji}</Text>
            <Text style={styles.roleTitle}>{role.title}</Text>
            <Text style={styles.roleDescription}>{role.description}</Text>
            {formData.roles.includes(role.id) && (
              <View style={styles.selectedIndicator}>
                <Ionicons name="checkmark-circle" size={24} color={designSystem.colors.primary} />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Let's Get Personal 🎭</Text>
      <Text style={styles.stepSubtitle}>Tell us about yourself</Text>
      
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>What should we call you?</Text>
        <TextInput
          style={styles.textInput}
          value={formData.name}
          onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
          placeholder="Enter your dance name"
          placeholderTextColor={designSystem.colors.textSecondary}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Where are you dancing?</Text>
        <TextInput
          style={styles.textInput}
          value={formData.city}
          onChangeText={(text) => setFormData(prev => ({ ...prev, city: text }))}
          placeholder="City, Country"
          placeholderTextColor={designSystem.colors.textSecondary}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Tell us your story (optional)</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          value={formData.bio}
          onChangeText={(text) => setFormData(prev => ({ ...prev, bio: text }))}
          placeholder="What's your dance journey?"
          placeholderTextColor={designSystem.colors.textSecondary}
          multiline
          numberOfLines={3}
        />
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Your Dance Styles 💫</Text>
      <Text style={styles.stepSubtitle}>What moves your soul? (Optional - skip to explore everything)</Text>
      
      <View style={styles.stylesContainer}>
        {danceStyles.map((style) => (
          <TouchableOpacity
            key={style}
            style={[
              styles.styleChip,
              formData.danceStyles.includes(style) && styles.styleChipSelected
            ]}
            onPress={() => toggleDanceStyle(style)}
          >
            <Text style={[
              styles.styleText,
              formData.danceStyles.includes(style) && styles.styleTextSelected
            ]}>
              {style}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderProgressBar = () => (
    <View style={styles.progressContainer}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${(currentStep / 3) * 100}%` }]} />
      </View>
      <Text style={styles.progressText}>{currentStep} of 3</Text>
    </View>
  );

  return (
    <LinearGradient colors={[designSystem.colors.background, designSystem.colors.surface]} style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderProgressBar()}
        
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
      </ScrollView>

      <View style={styles.buttonContainer}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.backButton} onPress={previousStep}>
            <Ionicons name="arrow-back" size={24} color={designSystem.colors.textSecondary} />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          style={styles.nextButton} 
          onPress={currentStep === 3 ? completeOnboardingFlow : nextStep}
        >
          <LinearGradient
            colors={[designSystem.colors.primary, designSystem.colors.secondary]}
            style={styles.nextButtonGradient}
          >
            <Text style={styles.nextButtonText}>
              {currentStep === 3 ? 'Start Dancing! 🎉' : 'Continue'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.skipButton}
          onPress={completeOnboardingFlow}
        >
          <Text style={styles.skipButtonText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 24,
  },
  stepContainer: {
    flex: 1,
    paddingVertical: 32,
  },
  progressContainer: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingTop: 60, // Account for status bar
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: designSystem.colors.primary,
    borderRadius: 2,
  },
  progressText: {
    color: designSystem.colors.textSecondary,
    fontSize: 14,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: designSystem.colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  rolesContainer: {
    gap: 16,
  },
  roleCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  roleCardSelected: {
    borderColor: designSystem.colors.primary,
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
  },
  roleEmoji: {
    fontSize: 32,
    marginBottom: 12,
  },
  roleTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
    lineHeight: 20,
  },
  selectedIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  inputContainer: {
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
    height: 80,
    textAlignVertical: 'top',
  },
  stylesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  styleChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  styleChipSelected: {
    backgroundColor: 'rgba(255, 110, 199, 0.2)',
    borderColor: designSystem.colors.primary,
  },
  styleText: {
    fontSize: 14,
    color: designSystem.colors.textSecondary,
  },
  styleTextSelected: {
    color: designSystem.colors.primary,
    fontWeight: '500',
  },
  buttonContainer: {
    padding: 24,
    paddingBottom: 40,
    gap: 12,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
  },
  nextButton: {
    width: '100%',
  },
  nextButtonGradient: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  skipButtonText: {
    fontSize: 16,
    color: designSystem.colors.textSecondary,
    textDecorationLine: 'underline',
  },
});