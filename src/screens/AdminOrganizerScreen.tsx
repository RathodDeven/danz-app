import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useThemedStyles } from '../hooks/useThemedStyles'
import { useAuth } from '../contexts/AuthContext'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { API_BASE_URL } from '../config/api'

interface PendingOrganizer {
  privy_id: string
  username?: string
  display_name?: string
  company_name?: string
  event_types?: string[]
  invited_by?: string
  social_media_links?: Record<string, string>
  website_url?: string
  organizer_bio?: string
  organizer_requested_at?: string
  created_at: string
}

export const AdminOrganizerScreen: React.FC = () => {
  const { styles, colors } = useThemedStyles()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  
  const [selectedOrganizer, setSelectedOrganizer] = useState<PendingOrganizer | null>(null)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  // Check if user is admin
  if (user?.role !== 'admin') {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.text}>Admin access required</Text>
      </View>
    )
  }

  // Fetch pending organizers
  const { data: pendingOrganizers, isLoading, refetch } = useQuery({
    queryKey: ['pendingOrganizers'],
    queryFn: async () => {
      const response = await axios.get(`${API_BASE_URL}/api/organizers/pending`, {
        headers: {
          Authorization: `Bearer ${await getAuthToken()}`,
        },
      })
      return response.data.organizers as PendingOrganizer[]
    },
  })

  // Approve organizer mutation
  const approveMutation = useMutation({
    mutationFn: async (organizerId: string) => {
      const response = await axios.post(
        `${API_BASE_URL}/api/organizers/${organizerId}/approve`,
        {},
        {
          headers: {
            Authorization: `Bearer ${await getAuthToken()}`,
          },
        }
      )
      return response.data
    },
    onSuccess: () => {
      Alert.alert('Success', 'Organizer approved successfully')
      queryClient.invalidateQueries({ queryKey: ['pendingOrganizers'] })
      setSelectedOrganizer(null)
    },
    onError: (error) => {
      Alert.alert('Error', 'Failed to approve organizer')
      console.error('Approval error:', error)
    },
  })

  // Reject organizer mutation
  const rejectMutation = useMutation({
    mutationFn: async ({ organizerId, reason }: { organizerId: string; reason: string }) => {
      const response = await axios.post(
        `${API_BASE_URL}/api/organizers/${organizerId}/reject`,
        { reason },
        {
          headers: {
            Authorization: `Bearer ${await getAuthToken()}`,
          },
        }
      )
      return response.data
    },
    onSuccess: () => {
      Alert.alert('Success', 'Organizer rejected')
      queryClient.invalidateQueries({ queryKey: ['pendingOrganizers'] })
      setSelectedOrganizer(null)
      setShowRejectModal(false)
      setRejectionReason('')
    },
    onError: (error) => {
      Alert.alert('Error', 'Failed to reject organizer')
      console.error('Rejection error:', error)
    },
  })

  const getAuthToken = async () => {
    // Get the auth token from Privy or your auth system
    // This is a placeholder - implement based on your auth setup
    return 'your-auth-token'
  }

  const handleApprove = (organizer: PendingOrganizer) => {
    Alert.alert(
      'Approve Organizer',
      `Are you sure you want to approve ${organizer.company_name || organizer.username}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: () => approveMutation.mutate(organizer.privy_id),
        },
      ]
    )
  }

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      Alert.alert('Error', 'Please provide a rejection reason')
      return
    }
    
    if (selectedOrganizer) {
      rejectMutation.mutate({
        organizerId: selectedOrganizer.privy_id,
        reason: rejectionReason,
      })
    }
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (isLoading && !refreshing) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.text}>Loading...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: 20 }}>
          <Text style={[styles.title, { marginBottom: 20 }]}>
            Pending Organizer Approvals
          </Text>

          {pendingOrganizers && pendingOrganizers.length === 0 ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <Feather name="check-circle" size={48} color={colors.text + '40'} />
              <Text style={[styles.text, { marginTop: 16, opacity: 0.6 }]}>
                No pending approvals
              </Text>
            </View>
          ) : (
            pendingOrganizers?.map((organizer) => (
              <View
                key={organizer.privy_id}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                {/* Header */}
                <View style={{ marginBottom: 12 }}>
                  <Text style={[styles.subtitle, { fontSize: 18 }]}>
                    {organizer.company_name || 'No Company Name'}
                  </Text>
                  <Text style={[styles.text, { opacity: 0.7, marginTop: 4 }]}>
                    @{organizer.username || 'unknown'} • {organizer.display_name || 'No display name'}
                  </Text>
                </View>

                {/* Details */}
                <View style={{ marginBottom: 12 }}>
                  <InfoRow label="Invited by" value={organizer.invited_by} />
                  <InfoRow 
                    label="Event Types" 
                    value={organizer.event_types?.join(', ')} 
                  />
                  <InfoRow label="Website" value={organizer.website_url} />
                  <InfoRow label="Bio" value={organizer.organizer_bio} />
                  <InfoRow 
                    label="Requested" 
                    value={formatDate(organizer.organizer_requested_at)} 
                  />
                </View>

                {/* Social Media Links */}
                {organizer.social_media_links && Object.keys(organizer.social_media_links).length > 0 && (
                  <View style={{ marginBottom: 12 }}>
                    <Text style={[styles.text, { fontWeight: '600', marginBottom: 8 }]}>
                      Social Media:
                    </Text>
                    {Object.entries(organizer.social_media_links).map(([platform, link]) => (
                      <Text key={platform} style={[styles.text, { opacity: 0.8, marginLeft: 8 }]}>
                        • {platform}: {link}
                      </Text>
                    ))}
                  </View>
                )}

                {/* Action Buttons */}
                <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
                  <TouchableOpacity
                    style={[
                      styles.primaryButton,
                      {
                        flex: 1,
                        paddingVertical: 12,
                        backgroundColor: colors.success,
                      },
                    ]}
                    onPress={() => handleApprove(organizer)}
                  >
                    <Text style={[styles.buttonText, { color: '#fff' }]}>
                      Approve
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.secondaryButton,
                      {
                        flex: 1,
                        paddingVertical: 12,
                        borderColor: colors.error,
                      },
                    ]}
                    onPress={() => {
                      setSelectedOrganizer(organizer)
                      setShowRejectModal(true)
                    }}
                  >
                    <Text style={[styles.buttonText, { color: colors.error }]}>
                      Reject
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Rejection Modal */}
      <Modal
        visible={showRejectModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRejectModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.5)',
              justifyContent: 'flex-end',
            }}
            activeOpacity={1}
            onPress={() => setShowRejectModal(false)}
          >
            <TouchableOpacity
              activeOpacity={1}
              style={{
                backgroundColor: colors.background,
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                padding: 20,
                paddingBottom: 40,
              }}
            >
              <View style={{ marginBottom: 20 }}>
                <Text style={[styles.subtitle, { fontSize: 20 }]}>
                  Reject Organizer
                </Text>
                <Text style={[styles.text, { opacity: 0.7, marginTop: 8 }]}>
                  {selectedOrganizer?.company_name || selectedOrganizer?.username}
                </Text>
              </View>

              <Text style={[styles.text, { marginBottom: 12 }]}>
                Rejection Reason (required)
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    color: colors.text,
                    borderColor: colors.border,
                    borderWidth: 1,
                    borderRadius: 12,
                    padding: 15,
                    minHeight: 100,
                    textAlignVertical: 'top',
                  },
                ]}
                value={rejectionReason}
                onChangeText={setRejectionReason}
                placeholder="Enter reason for rejection..."
                placeholderTextColor={colors.text + '50'}
                multiline
                numberOfLines={4}
              />

              <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
                <TouchableOpacity
                  style={[
                    styles.secondaryButton,
                    { flex: 1, paddingVertical: 14 },
                  ]}
                  onPress={() => {
                    setShowRejectModal(false)
                    setRejectionReason('')
                  }}
                >
                  <Text style={styles.buttonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    {
                      flex: 1,
                      paddingVertical: 14,
                      backgroundColor: colors.error,
                    },
                  ]}
                  onPress={handleReject}
                >
                  <Text style={[styles.buttonText, { color: '#fff' }]}>
                    Reject
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

const InfoRow: React.FC<{ label: string; value?: string | null }> = ({ label, value }) => {
  const { styles, colors } = useThemedStyles()
  
  if (!value) return null
  
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={[styles.text, { fontWeight: '600' }]}>
        {label}:
      </Text>
      <Text style={[styles.text, { opacity: 0.8, marginLeft: 8 }]}>
        {value}
      </Text>
    </View>
  )
}