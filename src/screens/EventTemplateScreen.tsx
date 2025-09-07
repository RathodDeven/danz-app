import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import type React from 'react'
import { useState } from 'react'
import {
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { type EventTemplate, eventTemplates, getTemplatesByCategory } from '../data/eventTemplates'
import { designSystem } from '../styles/designSystem'
import { fs, hs, ms, vs } from '../utils/responsive'

const { width: screenWidth } = Dimensions.get('window')

export const EventTemplateScreen: React.FC = () => {
  const navigation = useNavigation<any>()
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'popular' | 'community' | 'professional' | 'seasonal'
  >('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null)

  const categories = [
    { id: 'all', label: 'All Templates', emoji: '✨' },
    { id: 'popular', label: 'Popular', emoji: '🔥' },
    { id: 'community', label: 'Community', emoji: '🤝' },
    { id: 'professional', label: 'Pro', emoji: '🎓' },
    { id: 'seasonal', label: 'Seasonal', emoji: '🎊' },
  ]

  const getFilteredTemplates = () => {
    let templates =
      selectedCategory === 'all' ? eventTemplates : getTemplatesByCategory(selectedCategory as any)

    if (searchQuery) {
      templates = templates.filter(
        template =>
          template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          template.data.danceStyle.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    return templates
  }

  const handleSelectTemplate = (template: EventTemplate) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    // Navigate to CreateEventScreen with template data
    navigation.navigate('CreateEvent', { template: template.data, templateName: template.name })
  }

  const handleCreateFromScratch = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    navigation.navigate('CreateEvent', { template: null })
  }

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={ms(24)} color={designSystem.colors.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Choose a Template</Text>
      <View style={styles.placeholder} />
    </View>
  )

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchInputContainer}>
        <Ionicons name="search" size={ms(20)} color={designSystem.colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search templates..."
          placeholderTextColor={designSystem.colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={ms(20)} color={designSystem.colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  )

  const renderCategories = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.categoriesContainer}
      contentContainerStyle={styles.categoriesContent}
    >
      {categories.map(category => (
        <TouchableOpacity
          key={category.id}
          style={[
            styles.categoryChip,
            selectedCategory === category.id && styles.categoryChipActive,
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
            setSelectedCategory(category.id as any)
          }}
        >
          <Text style={styles.categoryEmoji}>{category.emoji}</Text>
          <Text
            style={[
              styles.categoryLabel,
              selectedCategory === category.id && styles.categoryLabelActive,
            ]}
          >
            {category.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )

  const renderCreateFromScratch = () => (
    <TouchableOpacity
      style={styles.createFromScratchCard}
      onPress={handleCreateFromScratch}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={['rgba(255, 110, 199, 0.1)', 'rgba(185, 103, 255, 0.1)']}
        style={styles.createFromScratchGradient}
      >
        <View style={styles.createFromScratchIcon}>
          <MaterialCommunityIcons name="plus" size={ms(28)} color={designSystem.colors.primary} />
        </View>
        <View style={styles.createFromScratchContent}>
          <Text style={styles.createFromScratchTitle}>Start from Scratch</Text>
          <Text style={styles.createFromScratchDescription}>
            Create a completely custom event with your own settings
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={ms(20)} color={designSystem.colors.primary} />
      </LinearGradient>
    </TouchableOpacity>
  )

  const renderTemplateCard = (template: EventTemplate) => {
    const isExpanded = expandedTemplate === template.id

    return (
      <TouchableOpacity
        key={template.id}
        style={styles.templateCard}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
          setExpandedTemplate(isExpanded ? null : template.id)
        }}
        activeOpacity={0.8}
      >
        <View style={styles.templateHeader}>
          <View style={styles.templateIcon}>
            <Text style={styles.templateEmoji}>{template.emoji}</Text>
          </View>
          <View style={styles.templateInfo}>
            <View style={styles.templateTitleRow}>
              <Text style={styles.templateName}>{template.name}</Text>
              {template.isPremium && (
                <View style={styles.premiumBadge}>
                  <Text style={styles.premiumText}>PRO</Text>
                </View>
              )}
            </View>
            <Text style={styles.templateDescription}>{template.description}</Text>
            <View style={styles.templateMeta}>
              <View style={styles.metaItem}>
                <MaterialCommunityIcons
                  name="music-note"
                  size={ms(14)}
                  color={designSystem.colors.textSecondary}
                />
                <Text style={styles.metaText}>{template.data.danceStyle}</Text>
              </View>
              <View style={styles.metaItem}>
                <MaterialCommunityIcons
                  name="clock-outline"
                  size={ms(14)}
                  color={designSystem.colors.textSecondary}
                />
                <Text style={styles.metaText}>{template.data.duration} min</Text>
              </View>
              <View style={styles.metaItem}>
                <MaterialCommunityIcons
                  name="account-group"
                  size={ms(14)}
                  color={designSystem.colors.textSecondary}
                />
                <Text style={styles.metaText}>{template.data.capacity} people</Text>
              </View>
            </View>
          </View>
        </View>

        {isExpanded && (
          <View style={styles.templateExpanded}>
            <View style={styles.divider} />

            <View style={styles.expandedSection}>
              <Text style={styles.expandedLabel}>Pricing</Text>
              <Text style={styles.expandedValue}>
                {template.data.currency === 'USD' ? '$' : '🪙'}
                {template.data.price}
                {template.data.earlyBirdDiscount &&
                  ` (Early bird: ${template.data.currency === 'USD' ? '$' : '🪙'}${template.data.earlyBirdPrice})`}
              </Text>
            </View>

            <View style={styles.expandedSection}>
              <Text style={styles.expandedLabel}>DANZ Rewards</Text>
              <Text style={styles.expandedValue}>
                {template.data.danzRewardPercentage}% back to attendees
              </Text>
            </View>

            <View style={styles.expandedSection}>
              <Text style={styles.expandedLabel}>Recurrence</Text>
              <Text style={styles.expandedValue}>
                {template.data.recurrence === 'none'
                  ? 'One-time event'
                  : template.data.recurrence === 'daily'
                    ? 'Daily'
                    : template.data.recurrence === 'weekly'
                      ? 'Weekly'
                      : 'Monthly'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.useTemplateButton}
              onPress={() => handleSelectTemplate(template)}
            >
              <LinearGradient
                colors={[designSystem.colors.primary, designSystem.colors.secondary]}
                style={styles.useTemplateGradient}
              >
                <Text style={styles.useTemplateText}>Use This Template</Text>
                <Ionicons name="arrow-forward" size={ms(18)} color="white" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    )
  }

  const filteredTemplates = getFilteredTemplates()

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
      {renderSearchBar()}
      {renderCategories()}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderCreateFromScratch()}

        {filteredTemplates.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>
              {selectedCategory === 'all'
                ? 'All Templates'
                : `${categories.find(c => c.id === selectedCategory)?.label} Templates`}
            </Text>
            {filteredTemplates.map(renderTemplateCard)}
          </>
        ) : (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="magnify"
              size={ms(48)}
              color={designSystem.colors.textSecondary}
            />
            <Text style={styles.emptyTitle}>No templates found</Text>
            <Text style={styles.emptyDescription}>
              Try adjusting your search or category filter
            </Text>
          </View>
        )}

        <View style={{ height: vs(100) }} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: designSystem.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: hs(24),
    paddingVertical: vs(16),
  },
  backButton: {
    width: ms(40),
    height: ms(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: fs(18),
    fontWeight: '600',
    color: designSystem.colors.text,
  },
  placeholder: {
    width: ms(40),
  },
  searchContainer: {
    paddingHorizontal: hs(24),
    marginBottom: vs(16),
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: ms(12),
    paddingHorizontal: hs(16),
    height: vs(48),
    gap: hs(12),
  },
  searchInput: {
    flex: 1,
    fontSize: fs(16),
    color: designSystem.colors.text,
  },
  categoriesContainer: {
    marginBottom: vs(20),
  },
  categoriesContent: {
    paddingHorizontal: hs(24),
    gap: hs(12),
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: ms(20),
    paddingHorizontal: hs(16),
    paddingVertical: vs(8),
    marginRight: hs(12),
    gap: hs(6),
  },
  categoryChipActive: {
    backgroundColor: 'rgba(255, 110, 199, 0.2)',
    borderWidth: 1,
    borderColor: designSystem.colors.primary,
  },
  categoryEmoji: {
    fontSize: fs(16),
  },
  categoryLabel: {
    fontSize: fs(14),
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  categoryLabelActive: {
    color: designSystem.colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: hs(24),
  },
  createFromScratchCard: {
    marginBottom: vs(24),
    borderRadius: ms(16),
    overflow: 'hidden',
  },
  createFromScratchGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: ms(20),
    gap: hs(16),
  },
  createFromScratchIcon: {
    width: ms(48),
    height: ms(48),
    borderRadius: ms(24),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  createFromScratchContent: {
    flex: 1,
  },
  createFromScratchTitle: {
    fontSize: fs(16),
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: vs(4),
  },
  createFromScratchDescription: {
    fontSize: fs(14),
    color: designSystem.colors.textSecondary,
  },
  sectionTitle: {
    fontSize: fs(18),
    fontWeight: '600',
    color: designSystem.colors.text,
    marginBottom: vs(16),
  },
  templateCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: ms(16),
    padding: ms(16),
    marginBottom: vs(16),
  },
  templateHeader: {
    flexDirection: 'row',
    gap: hs(12),
  },
  templateIcon: {
    width: ms(48),
    height: ms(48),
    borderRadius: ms(12),
    backgroundColor: 'rgba(255, 110, 199, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  templateEmoji: {
    fontSize: fs(24),
  },
  templateInfo: {
    flex: 1,
  },
  templateTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hs(8),
  },
  templateName: {
    fontSize: fs(16),
    fontWeight: '600',
    color: designSystem.colors.text,
    flex: 1,
  },
  premiumBadge: {
    backgroundColor: designSystem.colors.accent,
    paddingHorizontal: hs(8),
    paddingVertical: vs(2),
    borderRadius: ms(4),
  },
  premiumText: {
    fontSize: fs(10),
    fontWeight: '700',
    color: 'white',
  },
  templateDescription: {
    fontSize: fs(14),
    color: designSystem.colors.textSecondary,
    marginTop: vs(4),
    marginBottom: vs(8),
  },
  templateMeta: {
    flexDirection: 'row',
    gap: hs(16),
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hs(4),
  },
  metaText: {
    fontSize: fs(12),
    color: designSystem.colors.textSecondary,
  },
  templateExpanded: {
    marginTop: vs(16),
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: vs(16),
  },
  expandedSection: {
    marginBottom: vs(12),
  },
  expandedLabel: {
    fontSize: fs(12),
    color: designSystem.colors.textSecondary,
    marginBottom: vs(4),
  },
  expandedValue: {
    fontSize: fs(14),
    color: designSystem.colors.text,
    fontWeight: '500',
  },
  useTemplateButton: {
    marginTop: vs(16),
    borderRadius: ms(12),
    overflow: 'hidden',
  },
  useTemplateGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: vs(14),
    gap: hs(8),
  },
  useTemplateText: {
    fontSize: fs(16),
    fontWeight: '600',
    color: 'white',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: vs(60),
  },
  emptyTitle: {
    fontSize: fs(18),
    fontWeight: '600',
    color: designSystem.colors.text,
    marginTop: vs(16),
    marginBottom: vs(8),
  },
  emptyDescription: {
    fontSize: fs(14),
    color: designSystem.colors.textSecondary,
    textAlign: 'center',
  },
})
