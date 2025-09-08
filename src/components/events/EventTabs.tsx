import React from 'react'
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { designSystem } from '../../styles/designSystem'
import { moderateScale, scale, verticalScale } from '../../styles/responsive'

export type EventTabType = 'upcoming' | 'joined' | 'created'

interface EventTabsProps {
  selectedTab: EventTabType
  onTabChange: (tab: EventTabType) => void
  showCreatedTab?: boolean
}

export const EventTabs: React.FC<EventTabsProps> = ({
  selectedTab,
  onTabChange,
  showCreatedTab = false,
}) => {
  return (
    <View style={styles.tabs}>
      <TouchableOpacity
        style={[styles.tab, selectedTab === 'upcoming' && styles.activeTab]}
        onPress={() => onTabChange('upcoming')}
      >
        <Text style={[styles.tabText, selectedTab === 'upcoming' && styles.activeTabText]}>
          Upcoming
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, selectedTab === 'joined' && styles.activeTab]}
        onPress={() => onTabChange('joined')}
      >
        <Text style={[styles.tabText, selectedTab === 'joined' && styles.activeTabText]}>
          Joined
        </Text>
      </TouchableOpacity>
      
      {showCreatedTab && (
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'created' && styles.activeTab]}
          onPress={() => onTabChange('created')}
        >
          <Text style={[styles.tabText, selectedTab === 'created' && styles.activeTabText]}>
            Created
          </Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: scale(20),
    marginBottom: verticalScale(20),
    gap: scale(12),
  },
  tab: {
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(16),
    borderRadius: moderateScale(20),
    backgroundColor: `${designSystem.colors.white}10`,
  },
  activeTab: {
    backgroundColor: designSystem.colors.primary,
  },
  tabText: {
    fontSize: moderateScale(14),
    color: designSystem.colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: designSystem.colors.white,
  },
})