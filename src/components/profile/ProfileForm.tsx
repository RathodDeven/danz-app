import { Ionicons } from '@expo/vector-icons'
import * as ImagePicker from 'expo-image-picker'
import React, { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import type { User } from '../../contexts/AppContext'
import { useTheme } from '../../contexts/ThemeContext'
import { useCheckUsername } from '../../hooks/queries/useUserQueries'
import { useUploadImage } from '../../hooks/queries/useUploadQueries'
import { compressImage, formatFileSize } from '../../utils/imageUtils'
import { ImageLoader } from '../ui/ImageLoader'

interface ProfileFormProps {
  initialData?: Partial<User>
  onComplete: (userData: Partial<User>) => Promise<void>
  isOnboarding?: boolean
  currentStep?: number
  onStepChange?: (step: number) => void
}

const DANCE_STYLES = [
  'Hip Hop',
  'Ballet',
  'Contemporary',
  'Jazz',
  'Salsa',
  'Bachata',
  'Breaking',
  'Popping',
  'Locking',
  'House',
  'Afrobeats',
  'Dancehall',
]

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Professional']

export const ProfileForm: React.FC<ProfileFormProps> = ({
  initialData = {},
  onComplete,
  isOnboarding = false,
  currentStep = 0,
  onStepChange,
}) => {
  const { theme } = useTheme()
  const [step, setStep] = useState(currentStep)
  const [loading, setLoading] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [localAvatarUri, setLocalAvatarUri] = useState<string | null>(null)
  const [localCoverUri, setLocalCoverUri] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState<{ avatar?: string; cover?: string }>({})
  const [checkingUsername, setCheckingUsername] = useState(false)
  const [usernameError, setUsernameError] = useState('')
  const [usernameAvailable, setUsernameAvailable] = useState(false)
  const [usernameDebounceTimer, setUsernameDebounceTimer] = useState<NodeJS.Timeout | null>(null)
  const [usernameToCheck, setUsernameToCheck] = useState('')
  
  // Use TanStack Query hooks
  const uploadImageMutation = useUploadImage()
  const { data: usernameCheckData, refetch: checkUsernameAvailability } = useCheckUsername(
    usernameToCheck,
    {
      enabled: false, // Manual control
    }
  )

  const [formData, setFormData] = useState<Partial<User>>({
    username: initialData.username || '',
    display_name: initialData.display_name ?? '', // Use nullish coalescing to preserve empty string
    bio: initialData.bio || '',
    avatar_url: initialData.avatar_url || '',
    cover_image_url: initialData.cover_image_url || '',
    location: initialData.location || '',
    city: initialData.city || '',
    website: initialData.website || '',
    instagram: initialData.instagram || '',
    tiktok: initialData.tiktok || '',
    youtube: initialData.youtube || '',
    twitter: initialData.twitter || '',
    dance_styles: initialData.dance_styles || [],
    skill_level: initialData.skill_level || '',
    age: initialData.age,
    pronouns: initialData.pronouns || '',
  })

  useEffect(() => {
    if (onStepChange) {
      onStepChange(step)
    }
  }, [step, onStepChange])

  // Update form data when initialData changes (e.g., when user data loads)
  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setFormData({
        username: initialData.username || '',
        display_name: initialData.display_name ?? '',
        bio: initialData.bio || '',
        avatar_url: initialData.avatar_url || '',
        cover_image_url: initialData.cover_image_url || '',
        location: initialData.location || '',
        city: initialData.city || '',
        website: initialData.website || '',
        instagram: initialData.instagram || '',
        tiktok: initialData.tiktok || '',
        youtube: initialData.youtube || '',
        twitter: initialData.twitter || '',
        dance_styles: initialData.dance_styles || [],
        skill_level: initialData.skill_level || '',
        age: initialData.age,
        pronouns: initialData.pronouns || '',
      })

      // If in edit mode and images exist, set them to show preview
      if (!isOnboarding) {
        if (initialData.avatar_url) {
          setLocalAvatarUri(null) // Clear local URI to show actual uploaded image
        }
        if (initialData.cover_image_url) {
          setLocalCoverUri(null) // Clear local URI to show actual uploaded image
        }
      }
    }
  }, [initialData, isOnboarding])

  const pickImage = async (type: 'avatar' | 'cover' = 'avatar') => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: type === 'avatar' ? [1, 1] : [16, 9],
      quality: 1, // Get original quality, we'll compress later
      base64: false,
      exif: false,
    })

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0]

      // Show local preview immediately
      if (type === 'avatar') {
        setLocalAvatarUri(asset.uri)
      } else {
        setLocalCoverUri(asset.uri)
      }

      setUploadingImage(true)
      setUploadProgress({ ...uploadProgress, [type]: 'Compressing...' })

      try {
        // Compress the image to ~1MB
        const compressed = await compressImage(asset, type)
        console.log(
          `Compressed ${type} from ${formatFileSize(asset.width * asset.height * 4)} to ~${formatFileSize(compressed.fileSize || 0)}`,
        )

        setUploadProgress({ ...uploadProgress, [type]: 'Uploading...' })

        // Create a new asset object with compressed URI
        const compressedAsset = {
          ...asset,
          uri: compressed.uri,
          width: compressed.width,
          height: compressed.height,
        }

        // Upload the compressed image
        const uploadResult = await uploadImageMutation.mutateAsync({ file: compressedAsset, type })

        // Update form data with uploaded URL
        if (type === 'avatar') {
          setFormData(prev => ({ ...prev, avatar_url: uploadResult.url }))
          // Keep local preview until we confirm upload
        } else {
          setFormData(prev => ({ ...prev, cover_image_url: uploadResult.url }))
        }

        setUploadProgress({ ...uploadProgress, [type]: undefined })
      } catch (error) {
        // On error, remove local preview
        if (type === 'avatar') {
          setLocalAvatarUri(null)
        } else {
          setLocalCoverUri(null)
        }
        setUploadProgress({ ...uploadProgress, [type]: undefined })
        Alert.alert('Error', 'Failed to upload image. Please try again.')
        console.error('Upload error:', error)
      } finally {
        setUploadingImage(false)
      }
    }
  }

  const validateUsernameFormat = (username: string) => {
    if (!username) {
      setUsernameError('')
      setUsernameAvailable(false)
      return false
    }

    if (username.length < 3) {
      setUsernameError('Username must be at least 3 characters')
      setUsernameAvailable(false)
      return false
    }

    if (/\s/.test(username)) {
      setUsernameError('Username cannot contain spaces')
      setUsernameAvailable(false)
      return false
    }

    if (!/^[a-z0-9_]+$/.test(username)) {
      setUsernameError('Username can only contain lowercase letters, numbers, and underscores')
      setUsernameAvailable(false)
      return false
    }

    return true
  }

  const checkUsername = async (username: string) => {
    if (!validateUsernameFormat(username)) {
      return false
    }

    setCheckingUsername(true)
    setUsernameToCheck(username)
    
    try {
      const result = await checkUsernameAvailability()
      const available = result.data?.available || false
      
      if (!available) {
        setUsernameError('Username is already taken')
        setUsernameAvailable(false)
        return false
      }
      setUsernameError('')
      setUsernameAvailable(true)
      return true
    } catch (error) {
      console.error('Username check error:', error)
      setUsernameError('Error checking username availability')
      setUsernameAvailable(false)
      return false
    } finally {
      setCheckingUsername(false)
    }
  }

  const handleNext = async () => {
    if (isOnboarding && step === 0) {
      // Validate username on first step of onboarding
      if (!formData.username || formData.username.length < 3) {
        setUsernameError('Username must be at least 3 characters')
        return
      }
      if (!usernameAvailable && !checkingUsername) {
        // Do a final check if not already checked
        const isValid = await checkUsername(formData.username)
        if (!isValid) return
      }
    }

    if (step < getSteps().length - 1) {
      setStep(step + 1)
    } else {
      handleSubmit()
    }
  }

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1)
    }
  }

  const handleSubmit = async () => {
    if (isOnboarding && !formData.username) {
      Alert.alert('Error', 'Username is required')
      return
    }

    setLoading(true)
    try {
      await onComplete(formData)
    } catch (error) {
      Alert.alert('Error', 'Failed to save profile. Please try again.')
      console.error('Save error:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleDanceStyle = (style: string) => {
    const currentStyles = formData.dance_styles || []
    if (currentStyles.includes(style)) {
      setFormData(prev => ({
        ...prev,
        dance_styles: currentStyles.filter(s => s !== style),
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        dance_styles: [...currentStyles, style],
      }))
    }
  }

  const getSteps = () => {
    if (isOnboarding) {
      return [
        { title: 'Create Your Username', key: 'username' },
        { title: 'Add Your Photo', key: 'photo' },
        { title: 'Tell Us About You', key: 'about' },
        { title: 'Dance Styles', key: 'styles' },
        { title: 'Connect Social', key: 'social' },
      ]
    }
    return [{ title: 'Profile Information', key: 'all' }]
  }

  const renderStepContent = () => {
    const steps = getSteps()
    const currentStepData = steps[step]

    if (!isOnboarding) {
      // Edit mode - show all fields in scrollable form
      return renderAllFields()
    }

    // Onboarding mode - show step by step
    switch (currentStepData.key) {
      case 'username':
        return renderUsernameStep()
      case 'photo':
        return renderPhotoStep()
      case 'about':
        return renderAboutStep()
      case 'styles':
        return renderStylesStep()
      case 'social':
        return renderSocialStep()
      default:
        return null
    }
  }

  const usernameInputRef = React.useRef<TextInput>(null)

  const handleUsernameChange = (text: string) => {
    // Force lowercase and remove spaces
    const formattedUsername = text.toLowerCase().replace(/\s/g, '')
    setFormData(prev => ({ ...prev, username: formattedUsername }))
    setUsernameError('')
    setUsernameAvailable(false)

    // Only check availability in onboarding mode
    if (isOnboarding) {
      // Clear existing timer
      if (usernameDebounceTimer) {
        clearTimeout(usernameDebounceTimer)
      }

      // Set new timer for debounced check
      if (formattedUsername) {
        const timer = setTimeout(() => {
          if (validateUsernameFormat(formattedUsername)) {
            checkUsername(formattedUsername)
          }
        }, 500) // Check after 500ms of no typing
        setUsernameDebounceTimer(timer)
      }
    }
  }

  const renderUsernameStep = () => {
    const isEditMode = !isOnboarding
    const hasExistingUsername = initialData.username && initialData.username.length > 0
    const shouldDisableUsername = isEditMode && hasExistingUsername

    return (
      <View style={styles.stepContainer}>
        <Text style={[styles.stepTitle, { color: theme.colors.text }]}>
          {isOnboarding ? 'Choose your username' : 'Username'}
        </Text>
        <Text style={[styles.stepSubtitle, { color: theme.colors.textSecondary }]}>
          {isOnboarding
            ? 'This can only be set once, choose wisely!'
            : shouldDisableUsername
              ? "Username cannot be changed after it's set"
              : 'Set your username (can only be done once)'}
        </Text>

        <View style={styles.inputGroup}>
          <View
            style={[
              styles.inputWrapper,
              usernameError ? styles.inputError : null,
              usernameAvailable ? styles.inputSuccess : null,
              shouldDisableUsername ? styles.inputDisabled : null,
            ]}
          >
            <Text style={[styles.inputPrefix, { color: theme.colors.textSecondary }]}>@</Text>
            <TextInput
              ref={usernameInputRef}
              style={[styles.input, { color: theme.colors.text }]}
              value={formData.username}
              onChangeText={shouldDisableUsername ? undefined : handleUsernameChange}
              placeholder="username"
              placeholderTextColor={theme.colors.textSecondary}
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus={isOnboarding && step === 0}
              editable={!shouldDisableUsername}
            />
            {isOnboarding && checkingUsername && (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            )}
            {isOnboarding && !checkingUsername && usernameAvailable && (
              <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            )}
          </View>
          {isOnboarding && usernameError ? (
            <View style={styles.feedbackContainer}>
              <Ionicons name="close-circle" size={16} color="#FF6B6B" />
              <Text style={[styles.errorText, { color: '#FF6B6B', marginLeft: 4 }]}>
                {usernameError}
              </Text>
            </View>
          ) : isOnboarding && usernameAvailable ? (
            <View style={styles.feedbackContainer}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={[styles.successText, { color: '#4CAF50', marginLeft: 4 }]}>
                Username is available!
              </Text>
            </View>
          ) : isOnboarding &&
            formData.username &&
            formData.username.length >= 3 &&
            !checkingUsername ? (
            <View style={styles.feedbackContainer}>
              <ActivityIndicator size="small" color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary, marginLeft: 8 }]}>
                Checking availability...
              </Text>
            </View>
          ) : isOnboarding &&
            formData.username &&
            formData.username.length > 0 &&
            formData.username.length < 3 ? (
            <View style={styles.feedbackContainer}>
              <Ionicons name="information-circle" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary, marginLeft: 4 }]}>
                Username must be at least 3 characters
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: theme.colors.text }]}>Display Name</Text>
          <TextInput
            style={[
              styles.textInput,
              { color: theme.colors.text, backgroundColor: theme.colors.surface },
            ]}
            value={formData.display_name}
            onChangeText={text => setFormData(prev => ({ ...prev, display_name: text }))}
            placeholder="How should we call you?"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </View>
      </View>
    )
  }

  const renderPhotoStep = () => (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: theme.colors.text }]}>
        {isOnboarding ? 'Add your photos' : 'Profile Photos'}
      </Text>
      <Text style={[styles.stepSubtitle, { color: theme.colors.textSecondary }]}>
        Let the community see your amazing moves
      </Text>

      <View style={styles.profilePreviewContainer}>
        {/* Cover Image - Full Width */}
        <TouchableOpacity
          style={styles.coverPhotoWrapper}
          onPress={() => pickImage('cover')}
          disabled={uploadingImage}
          activeOpacity={0.9}
        >
          {localCoverUri || formData.cover_image_url ? (
            <View style={styles.coverImageWrapper}>
              <ImageLoader
                source={{ uri: localCoverUri || formData.cover_image_url || '' }}
                style={styles.coverPhotoFullWidth}
                placeholderColor={theme.colors.surface}
              />
              {uploadProgress.cover ? (
                <View style={[styles.uploadOverlay, styles.coverUploadOverlayFullWidth]}>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={styles.uploadText}>{uploadProgress.cover}</Text>
                </View>
              ) : (
                <View style={[styles.imageEditOverlay, styles.coverUploadOverlayFullWidth]}>
                  <Ionicons name="camera" size={30} color="#fff" />
                  <Text style={styles.imageEditText}>Change Cover</Text>
                </View>
              )}
            </View>
          ) : (
            <View
              style={[
                styles.coverPhotoPlaceholderFullWidth,
                { backgroundColor: theme.colors.surface, paddingBottom: 40 },
              ]}
            >
              <Ionicons name="image-outline" size={50} color={theme.colors.textSecondary} />
              <Text style={[styles.photoText, { color: theme.colors.textSecondary, fontSize: 16 }]}>
                Add cover image
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Profile Photo - Overlapping at bottom center */}
        <TouchableOpacity
          style={styles.profilePhotoOverlay}
          onPress={() => pickImage('avatar')}
          disabled={uploadingImage}
        >
          {localAvatarUri || formData.avatar_url ? (
            <View style={styles.imageContainer}>
              <ImageLoader
                source={{ uri: localAvatarUri || formData.avatar_url || '' }}
                style={styles.profilePhotoLarge}
                placeholderColor={theme.colors.surface}
              />
              {uploadProgress.avatar ? (
                <View style={styles.uploadOverlay}>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={styles.uploadText}>{uploadProgress.avatar}</Text>
                </View>
              ) : (
                <View style={styles.imageEditOverlay}>
                  <Ionicons name="camera" size={24} color="#fff" />
                </View>
              )}
            </View>
          ) : (
            <View
              style={[
                styles.profilePhotoPlaceholderLarge,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <Ionicons name="camera" size={40} color={theme.colors.textSecondary} />
              <Text style={[styles.photoText, { color: theme.colors.textSecondary, fontSize: 12 }]}>
                Add photo
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  )

  const renderAboutStep = () => (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: theme.colors.text }]}>Tell us about yourself</Text>
      <Text style={[styles.stepSubtitle, { color: theme.colors.textSecondary }]}>
        Help the community get to know you
      </Text>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Bio</Text>
        <TextInput
          style={[
            styles.textArea,
            { color: theme.colors.text, backgroundColor: theme.colors.surface },
          ]}
          value={formData.bio}
          onChangeText={text => setFormData(prev => ({ ...prev, bio: text }))}
          placeholder="Share your dance journey..."
          placeholderTextColor={theme.colors.textSecondary}
          multiline
          numberOfLines={4}
          maxLength={200}
        />
        <Text style={[styles.charCount, { color: theme.colors.textSecondary }]}>
          {formData.bio?.length || 0}/200
        </Text>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Location</Text>
        <TextInput
          style={[
            styles.textInput,
            { color: theme.colors.text, backgroundColor: theme.colors.surface },
          ]}
          value={formData.city}
          onChangeText={text => setFormData(prev => ({ ...prev, city: text }))}
          placeholder="City, Country"
          placeholderTextColor={theme.colors.textSecondary}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Pronouns</Text>
        <TextInput
          style={[
            styles.textInput,
            { color: theme.colors.text, backgroundColor: theme.colors.surface },
          ]}
          value={formData.pronouns}
          onChangeText={text => setFormData(prev => ({ ...prev, pronouns: text.toLowerCase() }))}
          placeholder="he/him, she/her, they/them"
          placeholderTextColor={theme.colors.textSecondary}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
    </View>
  )

  const renderStylesStep = () => (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: theme.colors.text }]}>Your dance styles</Text>
      <Text style={[styles.stepSubtitle, { color: theme.colors.textSecondary }]}>
        Select all that apply
      </Text>

      <View style={styles.tagsContainer}>
        {DANCE_STYLES.map(style => (
          <TouchableOpacity
            key={style}
            style={[
              styles.tag,
              { backgroundColor: theme.colors.surface },
              formData.dance_styles?.includes(style) && { backgroundColor: theme.colors.primary },
            ]}
            onPress={() => toggleDanceStyle(style)}
          >
            <Text
              style={[
                styles.tagText,
                { color: theme.colors.text },
                formData.dance_styles?.includes(style) && { color: '#fff' },
              ]}
            >
              {style}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Skill Level</Text>
        <View style={styles.skillLevels}>
          {SKILL_LEVELS.map(level => (
            <TouchableOpacity
              key={level}
              style={[
                styles.skillLevel,
                { backgroundColor: theme.colors.surface },
                formData.skill_level === level && { backgroundColor: theme.colors.primary },
              ]}
              onPress={() => setFormData(prev => ({ ...prev, skill_level: level }))}
            >
              <Text
                style={[
                  styles.skillLevelText,
                  { color: theme.colors.text },
                  formData.skill_level === level && { color: '#fff' },
                ]}
              >
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  )

  const renderSocialStep = () => (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: theme.colors.text }]}>Connect your socials</Text>
      <Text style={[styles.stepSubtitle, { color: theme.colors.textSecondary }]}>
        Optional - share your other platforms
      </Text>

      {[
        { key: 'instagram', icon: 'logo-instagram', placeholder: 'Instagram username' },
        { key: 'tiktok', icon: 'logo-tiktok', placeholder: 'TikTok username' },
        { key: 'youtube', icon: 'logo-youtube', placeholder: 'YouTube channel' },
        { key: 'twitter', icon: 'logo-twitter', placeholder: 'Twitter handle' },
      ].map(social => (
        <View key={social.key} style={styles.inputGroup}>
          <View style={styles.socialInput}>
            <Ionicons name={social.icon as any} size={24} color={theme.colors.textSecondary} />
            <TextInput
              style={[styles.socialTextInput, { color: theme.colors.text }]}
              value={formData[social.key as keyof User] as string}
              onChangeText={text => setFormData(prev => ({ ...prev, [social.key]: text }))}
              placeholder={social.placeholder}
              placeholderTextColor={theme.colors.textSecondary}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        </View>
      ))}
    </View>
  )

  const renderAllFields = () => (
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
      {renderPhotoStep()}
      <View style={styles.divider} />
      {renderUsernameStep()}
      <View style={styles.divider} />
      {renderAboutStep()}
      <View style={styles.divider} />
      {renderStylesStep()}
      <View style={styles.divider} />
      {renderSocialStep()}
    </ScrollView>
  )

  const steps = getSteps()
  const isLastStep = step === steps.length - 1

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {isOnboarding && (
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            {steps.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.progressStep,
                  { backgroundColor: theme.colors.surface },
                  index <= step && { backgroundColor: theme.colors.primary },
                ]}
              />
            ))}
          </View>
          <Text style={[styles.progressText, { color: theme.colors.textSecondary }]}>
            Step {step + 1} of {steps.length}
          </Text>
        </View>
      )}

      {renderStepContent()}

      <View style={styles.buttonContainer}>
        {isOnboarding && step > 0 && (
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: theme.colors.surface }]}
            onPress={handleBack}
          >
            <Text style={[styles.backButtonText, { color: theme.colors.text }]}>Back</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.nextButton,
            { backgroundColor: theme.colors.primary },
            (!isOnboarding || step > 0) && styles.flexButton,
            ((isOnboarding &&
              step === 0 &&
              (!formData.username ||
                !!usernameError ||
                checkingUsername ||
                (!usernameAvailable && formData.username.length >= 3))) ||
              uploadingImage) &&
              styles.buttonDisabled,
          ]}
          onPress={handleNext}
          disabled={
            loading ||
            uploadingImage ||
            (isOnboarding &&
              step === 0 &&
              (!formData.username ||
                !!usernameError ||
                checkingUsername ||
                (!usernameAvailable && formData.username.length >= 3)))
          }
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text
              style={[
                styles.nextButtonText,
                isOnboarding &&
                  step === 0 &&
                  (!formData.username ||
                    !!usernameError ||
                    checkingUsername ||
                    (!usernameAvailable && formData.username.length >= 3)) &&
                  styles.buttonTextDisabled,
              ]}
            >
              {isLastStep ? (isOnboarding ? "Let's Dance!" : 'Save Profile') : 'Continue'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  progressContainer: {
    padding: 20,
    alignItems: 'center',
  },
  progressBar: {
    flexDirection: 'row',
    width: '100%',
    height: 4,
    marginBottom: 12,
  },
  progressStep: {
    flex: 1,
    height: '100%',
    marginHorizontal: 2,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
  },
  stepContainer: {
    flex: 1,
    padding: 20,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(147, 51, 234, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  inputError: {
    borderColor: '#FF6B6B',
  },
  inputSuccess: {
    borderColor: '#4CAF50',
  },
  inputDisabled: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    opacity: 0.7,
  },
  inputPrefix: {
    fontSize: 18,
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 18,
  },
  textInput: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  textArea: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
  },
  successText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  infoText: {
    fontSize: 12,
    marginTop: 4,
  },
  feedbackContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingHorizontal: 4,
  },
  // Profile preview layout styles for onboarding
  profilePreviewContainer: {
    marginTop: 30,
    marginBottom: 20,
    marginHorizontal: -20, // Negative margin to make full width
    position: 'relative',
  },
  coverPhotoWrapper: {
    width: '100%',
    height: 200,
  },
  coverImageWrapper: {
    width: '100%',
    height: '100%',
  },
  coverPhotoFullWidth: {
    width: '100%',
    height: '100%',
  },
  coverPhotoPlaceholderFullWidth: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverUploadOverlayFullWidth: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 0,
  },
  profilePhotoOverlay: {
    position: 'absolute',
    bottom: -50,
    left: '50%',
    marginLeft: -60, // Half of photo width
    zIndex: 10,
  },
  profilePhotoLarge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#1a0033',
  },
  profilePhotoPlaceholderLarge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#1a0033',
  },
  // Legacy styles for edit mode
  photosContainer: {
    marginVertical: 20,
    gap: 30,
  },
  photoLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  photoContainer: {
    alignSelf: 'center',
  },
  photo: {
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  photoPlaceholder: {
    width: 150,
    height: 150,
    borderRadius: 75,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverImageContainer: {
    alignItems: 'center',
  },
  coverPhotoContainer: {
    alignSelf: 'center',
  },
  coverPhoto: {
    width: 300,
    height: 169,
    borderRadius: 12,
  },
  coverPhotoPlaceholder: {
    width: 300,
    height: 169,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderStyle: 'dashed',
  },
  photoText: {
    marginTop: 8,
    fontSize: 14,
  },
  imageContainer: {
    position: 'relative',
  },
  uploadOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 75,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverUploadOverlay: {
    borderRadius: 12,
  },
  uploadText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  imageEditOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 75,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.9,
  },
  imageEditText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  skipText: {
    fontSize: 14,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    margin: 4,
  },
  tagText: {
    fontSize: 14,
    fontWeight: '500',
  },
  skillLevels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillLevel: {
    flex: 1,
    minWidth: '45%',
    paddingVertical: 12,
    margin: 4,
    borderRadius: 12,
    alignItems: 'center',
  },
  skillLevelText: {
    fontSize: 14,
    fontWeight: '500',
  },
  socialInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
  },
  socialTextInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 20,
    paddingBottom: 34,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    marginRight: 12,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  flexButton: {
    flex: 1,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    backgroundColor: 'rgba(147, 51, 234, 0.3)',
    opacity: 0.6,
  },
  buttonTextDisabled: {
    color: 'rgba(255, 255, 255, 0.6)',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    marginVertical: 20,
  },
})
