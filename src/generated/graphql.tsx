import { gql } from '@apollo/client'
import * as Apollo from '@apollo/client'
export type Maybe<T> = T | null
export type InputMaybe<T> = Maybe<T>
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] }
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> }
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> }
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = {
  [_ in K]?: never
}
export type Incremental<T> =
  | T
  | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never }
const defaultOptions = {} as const
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string }
  String: { input: string; output: string }
  Boolean: { input: boolean; output: boolean }
  Int: { input: number; output: number }
  Float: { input: number; output: number }
  DateTime: { input: any; output: any }
  JSON: { input: any; output: any }
}

export type Achievement = {
  __typename?: 'Achievement'
  achievement_type: Scalars['String']['output']
  danz_reward?: Maybe<Scalars['Float']['output']>
  description?: Maybe<Scalars['String']['output']>
  icon?: Maybe<Scalars['String']['output']>
  id: Scalars['ID']['output']
  title: Scalars['String']['output']
  unlocked_at?: Maybe<Scalars['DateTime']['output']>
  user_id: Scalars['String']['output']
  xp_reward?: Maybe<Scalars['Int']['output']>
}

export type AdminStats = {
  __typename?: 'AdminStats'
  activeUsers: Scalars['Int']['output']
  eventsThisMonth: Scalars['Int']['output']
  newUsersThisMonth: Scalars['Int']['output']
  totalEvents: Scalars['Int']['output']
  totalRevenue: Scalars['Float']['output']
  totalUsers: Scalars['Int']['output']
  upcomingEvents: Scalars['Int']['output']
}

export type CreateEventInput = {
  category?: InputMaybe<EventCategory>
  currency?: InputMaybe<Scalars['String']['input']>
  dance_styles?: InputMaybe<Array<Scalars['String']['input']>>
  description?: InputMaybe<Scalars['String']['input']>
  end_date_time: Scalars['DateTime']['input']
  image_url?: InputMaybe<Scalars['String']['input']>
  is_featured?: InputMaybe<Scalars['Boolean']['input']>
  is_virtual?: InputMaybe<Scalars['Boolean']['input']>
  location_address?: InputMaybe<Scalars['String']['input']>
  location_city?: InputMaybe<Scalars['String']['input']>
  location_latitude?: InputMaybe<Scalars['Float']['input']>
  location_longitude?: InputMaybe<Scalars['Float']['input']>
  location_name: Scalars['String']['input']
  max_capacity?: InputMaybe<Scalars['Int']['input']>
  price_danz?: InputMaybe<Scalars['Float']['input']>
  price_usd?: InputMaybe<Scalars['Float']['input']>
  requirements?: InputMaybe<Scalars['String']['input']>
  skill_level?: InputMaybe<SkillLevel>
  start_date_time: Scalars['DateTime']['input']
  tags?: InputMaybe<Array<Scalars['String']['input']>>
  title: Scalars['String']['input']
  virtual_link?: InputMaybe<Scalars['String']['input']>
}

export type DanceBond = {
  __typename?: 'DanceBond'
  bond_level?: Maybe<Scalars['Int']['output']>
  created_at?: Maybe<Scalars['DateTime']['output']>
  id: Scalars['ID']['output']
  otherUser?: Maybe<User>
  shared_sessions?: Maybe<Scalars['Int']['output']>
  updated_at?: Maybe<Scalars['DateTime']['output']>
  user1_id: Scalars['String']['output']
  user2_id: Scalars['String']['output']
}

export type Event = {
  __typename?: 'Event'
  category?: Maybe<EventCategory>
  created_at: Scalars['DateTime']['output']
  currency?: Maybe<Scalars['String']['output']>
  current_capacity?: Maybe<Scalars['Int']['output']>
  dance_styles?: Maybe<Array<Scalars['String']['output']>>
  description?: Maybe<Scalars['String']['output']>
  distance?: Maybe<Scalars['Float']['output']>
  end_date_time: Scalars['DateTime']['output']
  facilitator?: Maybe<User>
  facilitator_id?: Maybe<Scalars['String']['output']>
  id: Scalars['ID']['output']
  image_url?: Maybe<Scalars['String']['output']>
  is_featured?: Maybe<Scalars['Boolean']['output']>
  is_registered?: Maybe<Scalars['Boolean']['output']>
  is_virtual?: Maybe<Scalars['Boolean']['output']>
  location_address?: Maybe<Scalars['String']['output']>
  location_city?: Maybe<Scalars['String']['output']>
  location_latitude?: Maybe<Scalars['Float']['output']>
  location_longitude?: Maybe<Scalars['Float']['output']>
  location_name: Scalars['String']['output']
  max_capacity?: Maybe<Scalars['Int']['output']>
  participants?: Maybe<Array<EventRegistration>>
  price_danz?: Maybe<Scalars['Float']['output']>
  price_usd?: Maybe<Scalars['Float']['output']>
  registration_count?: Maybe<Scalars['Int']['output']>
  requirements?: Maybe<Scalars['String']['output']>
  skill_level?: Maybe<SkillLevel>
  start_date_time: Scalars['DateTime']['output']
  status?: Maybe<EventStatus>
  tags?: Maybe<Array<Scalars['String']['output']>>
  title: Scalars['String']['output']
  updated_at: Scalars['DateTime']['output']
  user_registration_status?: Maybe<RegistrationStatus>
  virtual_link?: Maybe<Scalars['String']['output']>
}

export enum EventCategory {
  Ballet = 'ballet',
  Ballroom = 'ballroom',
  Battle = 'battle',
  Class = 'class',
  Contemporary = 'contemporary',
  Cultural = 'cultural',
  Fitness = 'fitness',
  HipHop = 'hip_hop',
  Jazz = 'jazz',
  Other = 'other',
  Performance = 'performance',
  Salsa = 'salsa',
  Social = 'social',
  Street = 'street',
  Workshop = 'workshop',
}

export type EventConnection = {
  __typename?: 'EventConnection'
  events: Array<Event>
  pageInfo: PageInfo
  totalCount: Scalars['Int']['output']
}

export type EventFilterInput = {
  category?: InputMaybe<EventCategory>
  city?: InputMaybe<Scalars['String']['input']>
  created_by?: InputMaybe<Scalars['String']['input']>
  created_by_me?: InputMaybe<Scalars['Boolean']['input']>
  dance_style?: InputMaybe<Scalars['String']['input']>
  endDate?: InputMaybe<Scalars['DateTime']['input']>
  facilitator_id?: InputMaybe<Scalars['String']['input']>
  is_featured?: InputMaybe<Scalars['Boolean']['input']>
  is_virtual?: InputMaybe<Scalars['Boolean']['input']>
  maxPrice?: InputMaybe<Scalars['Float']['input']>
  minPrice?: InputMaybe<Scalars['Float']['input']>
  nearLocation?: InputMaybe<LocationInput>
  registered_by?: InputMaybe<Scalars['String']['input']>
  registered_by_me?: InputMaybe<Scalars['Boolean']['input']>
  skill_level?: InputMaybe<SkillLevel>
  startDate?: InputMaybe<Scalars['DateTime']['input']>
  status?: InputMaybe<EventStatus>
}

export type EventRegistration = {
  __typename?: 'EventRegistration'
  admin_notes?: Maybe<Scalars['String']['output']>
  check_in_time?: Maybe<Scalars['DateTime']['output']>
  checked_in?: Maybe<Scalars['Boolean']['output']>
  created_at?: Maybe<Scalars['DateTime']['output']>
  event?: Maybe<Event>
  event_id: Scalars['String']['output']
  id: Scalars['ID']['output']
  payment_amount?: Maybe<Scalars['Float']['output']>
  payment_date?: Maybe<Scalars['DateTime']['output']>
  payment_status?: Maybe<PaymentStatus>
  registration_date?: Maybe<Scalars['DateTime']['output']>
  status?: Maybe<RegistrationStatus>
  updated_at?: Maybe<Scalars['DateTime']['output']>
  user?: Maybe<User>
  user_id: Scalars['String']['output']
  user_notes?: Maybe<Scalars['String']['output']>
}

export enum EventSortBy {
  CreatedAtDesc = 'created_at_desc',
  DateAsc = 'date_asc',
  DateDesc = 'date_desc',
  PriceAsc = 'price_asc',
  PriceDesc = 'price_desc',
  TitleAsc = 'title_asc',
  TitleDesc = 'title_desc',
}

export enum EventStatus {
  Cancelled = 'cancelled',
  Ongoing = 'ongoing',
  Past = 'past',
  Upcoming = 'upcoming',
}

export type FileUploadResponse = {
  __typename?: 'FileUploadResponse'
  filename?: Maybe<Scalars['String']['output']>
  message?: Maybe<Scalars['String']['output']>
  mimetype?: Maybe<Scalars['String']['output']>
  size?: Maybe<Scalars['Int']['output']>
  success: Scalars['Boolean']['output']
  url?: Maybe<Scalars['String']['output']>
}

export type LocationInput = {
  latitude: Scalars['Float']['input']
  longitude: Scalars['Float']['input']
  radius?: InputMaybe<Scalars['Float']['input']>
}

export enum MimeType {
  ApplicationMsword = 'APPLICATION_MSWORD',
  ApplicationPdf = 'APPLICATION_PDF',
  ApplicationVndOpenxmlformatsOfficedocumentWordprocessingmlDocument = 'APPLICATION_VND_OPENXMLFORMATS_OFFICEDOCUMENT_WORDPROCESSINGML_DOCUMENT',
  ImageGif = 'IMAGE_GIF',
  ImageJpeg = 'IMAGE_JPEG',
  ImagePng = 'IMAGE_PNG',
  ImageWebp = 'IMAGE_WEBP',
  VideoAvi = 'VIDEO_AVI',
  VideoMp4 = 'VIDEO_MP4',
  VideoQuicktime = 'VIDEO_QUICKTIME',
  VideoWebm = 'VIDEO_WEBM',
}

export type Mutation = {
  __typename?: 'Mutation'
  _empty?: Maybe<Scalars['String']['output']>
  approveOrganizer: User
  cancelEventRegistration: MutationResponse
  checkInParticipant: EventRegistration
  createDanceBond: DanceBond
  createEvent: Event
  deleteEvent: MutationResponse
  featureEvent: Event
  registerForEvent: EventRegistration
  updateDanceBond: DanceBond
  updateEvent: Event
  updateProfile: User
  updateRegistrationStatus: EventRegistration
  updateUserRole: User
}

export type MutationApproveOrganizerArgs = {
  approved: Scalars['Boolean']['input']
  userId: Scalars['String']['input']
}

export type MutationCancelEventRegistrationArgs = {
  eventId: Scalars['ID']['input']
}

export type MutationCheckInParticipantArgs = {
  eventId: Scalars['ID']['input']
  userId: Scalars['String']['input']
}

export type MutationCreateDanceBondArgs = {
  userId: Scalars['String']['input']
}

export type MutationCreateEventArgs = {
  input: CreateEventInput
}

export type MutationDeleteEventArgs = {
  id: Scalars['ID']['input']
}

export type MutationFeatureEventArgs = {
  eventId: Scalars['ID']['input']
  featured: Scalars['Boolean']['input']
}

export type MutationRegisterForEventArgs = {
  eventId: Scalars['ID']['input']
  notes?: InputMaybe<Scalars['String']['input']>
}

export type MutationUpdateDanceBondArgs = {
  level: Scalars['Int']['input']
  userId: Scalars['String']['input']
}

export type MutationUpdateEventArgs = {
  id: Scalars['ID']['input']
  input: UpdateEventInput
}

export type MutationUpdateProfileArgs = {
  input: UpdateProfileInput
}

export type MutationUpdateRegistrationStatusArgs = {
  adminNotes?: InputMaybe<Scalars['String']['input']>
  eventId: Scalars['ID']['input']
  status: RegistrationStatus
  userId: Scalars['String']['input']
}

export type MutationUpdateUserRoleArgs = {
  role: UserRole
  userId: Scalars['String']['input']
}

export type MutationResponse = {
  __typename?: 'MutationResponse'
  code?: Maybe<Scalars['String']['output']>
  message?: Maybe<Scalars['String']['output']>
  success: Scalars['Boolean']['output']
}

export type PageInfo = {
  __typename?: 'PageInfo'
  endCursor?: Maybe<Scalars['String']['output']>
  hasNextPage: Scalars['Boolean']['output']
  hasPreviousPage: Scalars['Boolean']['output']
  startCursor?: Maybe<Scalars['String']['output']>
}

export type PaginationInput = {
  cursor?: InputMaybe<Scalars['String']['input']>
  limit?: InputMaybe<Scalars['Int']['input']>
  offset?: InputMaybe<Scalars['Int']['input']>
}

export enum PaymentStatus {
  Free = 'free',
  Paid = 'paid',
  Pending = 'pending',
  Refunded = 'refunded',
}

export type Query = {
  __typename?: 'Query'
  _empty?: Maybe<Scalars['String']['output']>
  adminStats: AdminStats
  checkUsername: Scalars['Boolean']['output']
  event?: Maybe<Event>
  eventRegistrations: Array<EventRegistration>
  events: EventConnection
  getUploadUrl: UploadUrl
  me?: Maybe<User>
  myDanceBonds: Array<DanceBond>
  pendingOrganizers: UserConnection
  reportedContent?: Maybe<Scalars['JSON']['output']>
  user?: Maybe<User>
  users: UserConnection
}

export type QueryCheckUsernameArgs = {
  username: Scalars['String']['input']
}

export type QueryEventArgs = {
  id: Scalars['ID']['input']
}

export type QueryEventRegistrationsArgs = {
  eventId: Scalars['ID']['input']
  status?: InputMaybe<RegistrationStatus>
}

export type QueryEventsArgs = {
  filter?: InputMaybe<EventFilterInput>
  pagination?: InputMaybe<PaginationInput>
  sortBy?: InputMaybe<EventSortBy>
}

export type QueryGetUploadUrlArgs = {
  fileName: Scalars['String']['input']
  mimeType: MimeType
  uploadType: UploadType
}

export type QueryPendingOrganizersArgs = {
  pagination?: InputMaybe<PaginationInput>
}

export type QueryReportedContentArgs = {
  pagination?: InputMaybe<PaginationInput>
  status?: InputMaybe<Scalars['String']['input']>
  type?: InputMaybe<Scalars['String']['input']>
}

export type QueryUserArgs = {
  id: Scalars['String']['input']
}

export type QueryUsersArgs = {
  filter?: InputMaybe<UserFilterInput>
  pagination?: InputMaybe<PaginationInput>
}

export enum RegistrationStatus {
  Attended = 'attended',
  Cancelled = 'cancelled',
  NoShow = 'no_show',
  Registered = 'registered',
}

export enum SkillLevel {
  Advanced = 'advanced',
  All = 'all',
  Beginner = 'beginner',
  Intermediate = 'intermediate',
}

export type Subscription = {
  __typename?: 'Subscription'
  _empty?: Maybe<Scalars['String']['output']>
}

export type UpdateEventInput = {
  category?: InputMaybe<EventCategory>
  currency?: InputMaybe<Scalars['String']['input']>
  dance_styles?: InputMaybe<Array<Scalars['String']['input']>>
  description?: InputMaybe<Scalars['String']['input']>
  end_date_time?: InputMaybe<Scalars['DateTime']['input']>
  image_url?: InputMaybe<Scalars['String']['input']>
  is_featured?: InputMaybe<Scalars['Boolean']['input']>
  is_virtual?: InputMaybe<Scalars['Boolean']['input']>
  location_address?: InputMaybe<Scalars['String']['input']>
  location_city?: InputMaybe<Scalars['String']['input']>
  location_latitude?: InputMaybe<Scalars['Float']['input']>
  location_longitude?: InputMaybe<Scalars['Float']['input']>
  location_name?: InputMaybe<Scalars['String']['input']>
  max_capacity?: InputMaybe<Scalars['Int']['input']>
  price_danz?: InputMaybe<Scalars['Float']['input']>
  price_usd?: InputMaybe<Scalars['Float']['input']>
  requirements?: InputMaybe<Scalars['String']['input']>
  skill_level?: InputMaybe<SkillLevel>
  start_date_time?: InputMaybe<Scalars['DateTime']['input']>
  tags?: InputMaybe<Array<Scalars['String']['input']>>
  title?: InputMaybe<Scalars['String']['input']>
  virtual_link?: InputMaybe<Scalars['String']['input']>
}

export type UpdateProfileInput = {
  age?: InputMaybe<Scalars['Int']['input']>
  allow_messages?: InputMaybe<Scalars['Boolean']['input']>
  avatar_url?: InputMaybe<Scalars['String']['input']>
  bio?: InputMaybe<Scalars['String']['input']>
  city?: InputMaybe<Scalars['String']['input']>
  company_name?: InputMaybe<Scalars['String']['input']>
  cover_image_url?: InputMaybe<Scalars['String']['input']>
  dance_styles?: InputMaybe<Array<Scalars['String']['input']>>
  display_name?: InputMaybe<Scalars['String']['input']>
  event_types?: InputMaybe<Array<Scalars['String']['input']>>
  favorite_music?: InputMaybe<Array<Scalars['String']['input']>>
  instagram?: InputMaybe<Scalars['String']['input']>
  invited_by?: InputMaybe<Scalars['String']['input']>
  is_public?: InputMaybe<Scalars['Boolean']['input']>
  latitude?: InputMaybe<Scalars['Float']['input']>
  location?: InputMaybe<Scalars['String']['input']>
  longitude?: InputMaybe<Scalars['Float']['input']>
  notification_preferences?: InputMaybe<Scalars['JSON']['input']>
  organizer_bio?: InputMaybe<Scalars['String']['input']>
  pronouns?: InputMaybe<Scalars['String']['input']>
  show_location?: InputMaybe<Scalars['Boolean']['input']>
  skill_level?: InputMaybe<SkillLevel>
  social_media_links?: InputMaybe<Scalars['JSON']['input']>
  tiktok?: InputMaybe<Scalars['String']['input']>
  twitter?: InputMaybe<Scalars['String']['input']>
  username?: InputMaybe<Scalars['String']['input']>
  website?: InputMaybe<Scalars['String']['input']>
  website_url?: InputMaybe<Scalars['String']['input']>
  youtube?: InputMaybe<Scalars['String']['input']>
}

export enum UploadType {
  Avatar = 'avatar',
  Cover = 'cover',
  Event = 'event',
  General = 'general',
  Post = 'post',
}

export type UploadUrl = {
  __typename?: 'UploadUrl'
  expires: Scalars['Int']['output']
  fields: Scalars['JSON']['output']
  key: Scalars['String']['output']
  maxSize: Scalars['Int']['output']
  publicUrl: Scalars['String']['output']
  success: Scalars['Boolean']['output']
  uploadUrl: Scalars['String']['output']
}

export type User = {
  __typename?: 'User'
  achievements?: Maybe<Array<Achievement>>
  age?: Maybe<Scalars['Int']['output']>
  allow_messages?: Maybe<Scalars['Boolean']['output']>
  avatar_url?: Maybe<Scalars['String']['output']>
  bio?: Maybe<Scalars['String']['output']>
  city?: Maybe<Scalars['String']['output']>
  company_name?: Maybe<Scalars['String']['output']>
  cover_image_url?: Maybe<Scalars['String']['output']>
  created_at?: Maybe<Scalars['DateTime']['output']>
  dance_bonds_count?: Maybe<Scalars['Int']['output']>
  dance_styles?: Maybe<Array<Scalars['String']['output']>>
  display_name?: Maybe<Scalars['String']['output']>
  event_types?: Maybe<Array<Scalars['String']['output']>>
  favorite_music?: Maybe<Array<Scalars['String']['output']>>
  instagram?: Maybe<Scalars['String']['output']>
  invited_by?: Maybe<Scalars['String']['output']>
  is_organizer_approved?: Maybe<Scalars['Boolean']['output']>
  is_public?: Maybe<Scalars['Boolean']['output']>
  last_active_at?: Maybe<Scalars['DateTime']['output']>
  latitude?: Maybe<Scalars['Float']['output']>
  level?: Maybe<Scalars['Int']['output']>
  location?: Maybe<Scalars['String']['output']>
  longest_streak?: Maybe<Scalars['Int']['output']>
  longitude?: Maybe<Scalars['Float']['output']>
  notification_preferences?: Maybe<Scalars['JSON']['output']>
  organizer_approved_at?: Maybe<Scalars['DateTime']['output']>
  organizer_approved_by?: Maybe<Scalars['String']['output']>
  organizer_bio?: Maybe<Scalars['String']['output']>
  organizer_rejection_reason?: Maybe<Scalars['String']['output']>
  organizer_requested_at?: Maybe<Scalars['DateTime']['output']>
  privy_id: Scalars['String']['output']
  pronouns?: Maybe<Scalars['String']['output']>
  role?: Maybe<UserRole>
  show_location?: Maybe<Scalars['Boolean']['output']>
  skill_level?: Maybe<SkillLevel>
  social_media_links?: Maybe<Scalars['JSON']['output']>
  subscription_tier?: Maybe<Scalars['String']['output']>
  tiktok?: Maybe<Scalars['String']['output']>
  total_achievements?: Maybe<Scalars['Int']['output']>
  total_dance_time?: Maybe<Scalars['Int']['output']>
  total_events_attended?: Maybe<Scalars['Int']['output']>
  total_events_created?: Maybe<Scalars['Int']['output']>
  total_sessions?: Maybe<Scalars['Int']['output']>
  twitter?: Maybe<Scalars['String']['output']>
  upcoming_events_count?: Maybe<Scalars['Int']['output']>
  updated_at?: Maybe<Scalars['DateTime']['output']>
  username?: Maybe<Scalars['String']['output']>
  website?: Maybe<Scalars['String']['output']>
  website_url?: Maybe<Scalars['String']['output']>
  xp?: Maybe<Scalars['Int']['output']>
  youtube?: Maybe<Scalars['String']['output']>
}

export type UserConnection = {
  __typename?: 'UserConnection'
  pageInfo: PageInfo
  totalCount: Scalars['Int']['output']
  users: Array<User>
}

export type UserFilterInput = {
  city?: InputMaybe<Scalars['String']['input']>
  dance_style?: InputMaybe<Scalars['String']['input']>
  is_organizer_approved?: InputMaybe<Scalars['Boolean']['input']>
  role?: InputMaybe<UserRole>
  skill_level?: InputMaybe<SkillLevel>
}

export enum UserRole {
  Admin = 'admin',
  Manager = 'manager',
  Organizer = 'organizer',
  User = 'user',
}

export type EventBasicInfoFragment = {
  __typename?: 'Event'
  id: string
  title: string
  description?: string | null
  category?: EventCategory | null
  image_url?: string | null
  location_name: string
  location_address?: string | null
  location_city?: string | null
  location_latitude?: number | null
  location_longitude?: number | null
  start_date_time: any
  end_date_time: any
  price_usd?: number | null
  price_danz?: number | null
  skill_level?: SkillLevel | null
  is_virtual?: boolean | null
  is_featured?: boolean | null
  status?: EventStatus | null
  registration_count?: number | null
}

export type EventFullInfoFragment = {
  __typename?: 'Event'
  id: string
  title: string
  description?: string | null
  category?: EventCategory | null
  image_url?: string | null
  location_name: string
  location_address?: string | null
  location_city?: string | null
  location_latitude?: number | null
  location_longitude?: number | null
  facilitator_id?: string | null
  max_capacity?: number | null
  current_capacity?: number | null
  price_usd?: number | null
  price_danz?: number | null
  is_featured?: boolean | null
  skill_level?: SkillLevel | null
  is_virtual?: boolean | null
  virtual_link?: string | null
  requirements?: string | null
  tags?: Array<string> | null
  dance_styles?: Array<string> | null
  currency?: string | null
  start_date_time: any
  end_date_time: any
  created_at: any
  updated_at: any
  status?: EventStatus | null
  is_registered?: boolean | null
  user_registration_status?: RegistrationStatus | null
  distance?: number | null
  registration_count?: number | null
  facilitator?: {
    __typename?: 'User'
    privy_id: string
    username?: string | null
    display_name?: string | null
    avatar_url?: string | null
    cover_image_url?: string | null
    bio?: string | null
    role?: UserRole | null
    is_organizer_approved?: boolean | null
    company_name?: string | null
    organizer_bio?: string | null
    event_types?: Array<string> | null
    website?: string | null
    website_url?: string | null
    location?: string | null
    city?: string | null
    dance_styles?: Array<string> | null
    skill_level?: SkillLevel | null
  } | null
}

export type EventWithParticipantsFragment = {
  __typename?: 'Event'
  id: string
  title: string
  description?: string | null
  category?: EventCategory | null
  image_url?: string | null
  location_name: string
  location_address?: string | null
  location_city?: string | null
  location_latitude?: number | null
  location_longitude?: number | null
  facilitator_id?: string | null
  max_capacity?: number | null
  current_capacity?: number | null
  price_usd?: number | null
  price_danz?: number | null
  is_featured?: boolean | null
  skill_level?: SkillLevel | null
  is_virtual?: boolean | null
  virtual_link?: string | null
  requirements?: string | null
  tags?: Array<string> | null
  dance_styles?: Array<string> | null
  currency?: string | null
  start_date_time: any
  end_date_time: any
  created_at: any
  updated_at: any
  status?: EventStatus | null
  is_registered?: boolean | null
  user_registration_status?: RegistrationStatus | null
  distance?: number | null
  registration_count?: number | null
  participants?: Array<{
    __typename?: 'EventRegistration'
    id: string
    user_id: string
    status?: RegistrationStatus | null
    registration_date?: any | null
    payment_status?: PaymentStatus | null
    user?: {
      __typename?: 'User'
      privy_id: string
      username?: string | null
      display_name?: string | null
      avatar_url?: string | null
      cover_image_url?: string | null
      bio?: string | null
      role?: UserRole | null
    } | null
  }> | null
  facilitator?: {
    __typename?: 'User'
    privy_id: string
    username?: string | null
    display_name?: string | null
    avatar_url?: string | null
    cover_image_url?: string | null
    bio?: string | null
    role?: UserRole | null
    is_organizer_approved?: boolean | null
    company_name?: string | null
    organizer_bio?: string | null
    event_types?: Array<string> | null
    website?: string | null
    website_url?: string | null
    location?: string | null
    city?: string | null
    dance_styles?: Array<string> | null
    skill_level?: SkillLevel | null
  } | null
}

export type UserBasicInfoFragment = {
  __typename?: 'User'
  privy_id: string
  username?: string | null
  display_name?: string | null
  avatar_url?: string | null
  cover_image_url?: string | null
  bio?: string | null
  role?: UserRole | null
}

export type UserFullInfoFragment = {
  __typename?: 'User'
  privy_id: string
  username?: string | null
  display_name?: string | null
  avatar_url?: string | null
  cover_image_url?: string | null
  bio?: string | null
  role?: UserRole | null
  location?: string | null
  city?: string | null
  latitude?: number | null
  longitude?: number | null
  website?: string | null
  website_url?: string | null
  instagram?: string | null
  tiktok?: string | null
  youtube?: string | null
  twitter?: string | null
  pronouns?: string | null
  dance_styles?: Array<string> | null
  skill_level?: SkillLevel | null
  favorite_music?: Array<string> | null
  age?: number | null
  is_public?: boolean | null
  allow_messages?: boolean | null
  show_location?: boolean | null
  notification_preferences?: any | null
  xp?: number | null
  level?: number | null
  subscription_tier?: string | null
  total_dance_time?: number | null
  total_sessions?: number | null
  longest_streak?: number | null
  is_organizer_approved?: boolean | null
  organizer_approved_by?: string | null
  organizer_approved_at?: any | null
  company_name?: string | null
  organizer_bio?: string | null
  event_types?: Array<string> | null
  invited_by?: string | null
  social_media_links?: any | null
  organizer_requested_at?: any | null
  organizer_rejection_reason?: string | null
  total_events_attended?: number | null
  total_events_created?: number | null
  upcoming_events_count?: number | null
  total_achievements?: number | null
  dance_bonds_count?: number | null
  created_at?: any | null
  updated_at?: any | null
  last_active_at?: any | null
}

export type UserOrganizerInfoFragment = {
  __typename?: 'User'
  privy_id: string
  username?: string | null
  display_name?: string | null
  avatar_url?: string | null
  cover_image_url?: string | null
  bio?: string | null
  role?: UserRole | null
  is_organizer_approved?: boolean | null
  company_name?: string | null
  organizer_bio?: string | null
  event_types?: Array<string> | null
  website?: string | null
  website_url?: string | null
  location?: string | null
  city?: string | null
  dance_styles?: Array<string> | null
  skill_level?: SkillLevel | null
}

export type CreateEventMutationVariables = Exact<{
  input: CreateEventInput
}>

export type CreateEventMutation = {
  __typename?: 'Mutation'
  createEvent: {
    __typename?: 'Event'
    id: string
    title: string
    description?: string | null
    category?: EventCategory | null
    image_url?: string | null
    location_name: string
    location_address?: string | null
    location_city?: string | null
    location_latitude?: number | null
    location_longitude?: number | null
    facilitator_id?: string | null
    max_capacity?: number | null
    current_capacity?: number | null
    price_usd?: number | null
    price_danz?: number | null
    is_featured?: boolean | null
    skill_level?: SkillLevel | null
    is_virtual?: boolean | null
    virtual_link?: string | null
    requirements?: string | null
    tags?: Array<string> | null
    dance_styles?: Array<string> | null
    currency?: string | null
    start_date_time: any
    end_date_time: any
    created_at: any
    updated_at: any
    status?: EventStatus | null
    is_registered?: boolean | null
    user_registration_status?: RegistrationStatus | null
    distance?: number | null
    registration_count?: number | null
    facilitator?: {
      __typename?: 'User'
      privy_id: string
      username?: string | null
      display_name?: string | null
      avatar_url?: string | null
      cover_image_url?: string | null
      bio?: string | null
      role?: UserRole | null
      is_organizer_approved?: boolean | null
      company_name?: string | null
      organizer_bio?: string | null
      event_types?: Array<string> | null
      website?: string | null
      website_url?: string | null
      location?: string | null
      city?: string | null
      dance_styles?: Array<string> | null
      skill_level?: SkillLevel | null
    } | null
  }
}

export type UpdateEventMutationVariables = Exact<{
  id: Scalars['ID']['input']
  input: UpdateEventInput
}>

export type UpdateEventMutation = {
  __typename?: 'Mutation'
  updateEvent: {
    __typename?: 'Event'
    id: string
    title: string
    description?: string | null
    category?: EventCategory | null
    image_url?: string | null
    location_name: string
    location_address?: string | null
    location_city?: string | null
    location_latitude?: number | null
    location_longitude?: number | null
    facilitator_id?: string | null
    max_capacity?: number | null
    current_capacity?: number | null
    price_usd?: number | null
    price_danz?: number | null
    is_featured?: boolean | null
    skill_level?: SkillLevel | null
    is_virtual?: boolean | null
    virtual_link?: string | null
    requirements?: string | null
    tags?: Array<string> | null
    dance_styles?: Array<string> | null
    currency?: string | null
    start_date_time: any
    end_date_time: any
    created_at: any
    updated_at: any
    status?: EventStatus | null
    is_registered?: boolean | null
    user_registration_status?: RegistrationStatus | null
    distance?: number | null
    registration_count?: number | null
    facilitator?: {
      __typename?: 'User'
      privy_id: string
      username?: string | null
      display_name?: string | null
      avatar_url?: string | null
      cover_image_url?: string | null
      bio?: string | null
      role?: UserRole | null
      is_organizer_approved?: boolean | null
      company_name?: string | null
      organizer_bio?: string | null
      event_types?: Array<string> | null
      website?: string | null
      website_url?: string | null
      location?: string | null
      city?: string | null
      dance_styles?: Array<string> | null
      skill_level?: SkillLevel | null
    } | null
  }
}

export type DeleteEventMutationVariables = Exact<{
  id: Scalars['ID']['input']
}>

export type DeleteEventMutation = {
  __typename?: 'Mutation'
  deleteEvent: { __typename?: 'MutationResponse'; success: boolean; message?: string | null }
}

export type RegisterForEventMutationVariables = Exact<{
  eventId: Scalars['ID']['input']
  notes?: InputMaybe<Scalars['String']['input']>
}>

export type RegisterForEventMutation = {
  __typename?: 'Mutation'
  registerForEvent: {
    __typename?: 'EventRegistration'
    id: string
    event_id: string
    user_id: string
    status?: RegistrationStatus | null
    registration_date?: any | null
    payment_status?: PaymentStatus | null
    payment_amount?: number | null
    event?: {
      __typename?: 'Event'
      id: string
      title: string
      description?: string | null
      category?: EventCategory | null
      image_url?: string | null
      location_name: string
      location_address?: string | null
      location_city?: string | null
      location_latitude?: number | null
      location_longitude?: number | null
      start_date_time: any
      end_date_time: any
      price_usd?: number | null
      price_danz?: number | null
      skill_level?: SkillLevel | null
      is_virtual?: boolean | null
      is_featured?: boolean | null
      status?: EventStatus | null
      registration_count?: number | null
    } | null
    user?: {
      __typename?: 'User'
      privy_id: string
      username?: string | null
      display_name?: string | null
      avatar_url?: string | null
      cover_image_url?: string | null
      bio?: string | null
      role?: UserRole | null
    } | null
  }
}

export type CancelEventRegistrationMutationVariables = Exact<{
  eventId: Scalars['ID']['input']
}>

export type CancelEventRegistrationMutation = {
  __typename?: 'Mutation'
  cancelEventRegistration: {
    __typename?: 'MutationResponse'
    success: boolean
    message?: string | null
  }
}

export type CheckInParticipantMutationVariables = Exact<{
  eventId: Scalars['ID']['input']
  userId: Scalars['String']['input']
}>

export type CheckInParticipantMutation = {
  __typename?: 'Mutation'
  checkInParticipant: {
    __typename?: 'EventRegistration'
    id: string
    checked_in?: boolean | null
    check_in_time?: any | null
  }
}

export type UpdateProfileMutationVariables = Exact<{
  input: UpdateProfileInput
}>

export type UpdateProfileMutation = {
  __typename?: 'Mutation'
  updateProfile: {
    __typename?: 'User'
    privy_id: string
    username?: string | null
    display_name?: string | null
    avatar_url?: string | null
    cover_image_url?: string | null
    bio?: string | null
    role?: UserRole | null
    location?: string | null
    city?: string | null
    latitude?: number | null
    longitude?: number | null
    website?: string | null
    website_url?: string | null
    instagram?: string | null
    tiktok?: string | null
    youtube?: string | null
    twitter?: string | null
    pronouns?: string | null
    dance_styles?: Array<string> | null
    skill_level?: SkillLevel | null
    favorite_music?: Array<string> | null
    age?: number | null
    is_public?: boolean | null
    allow_messages?: boolean | null
    show_location?: boolean | null
    notification_preferences?: any | null
    xp?: number | null
    level?: number | null
    subscription_tier?: string | null
    total_dance_time?: number | null
    total_sessions?: number | null
    longest_streak?: number | null
    is_organizer_approved?: boolean | null
    organizer_approved_by?: string | null
    organizer_approved_at?: any | null
    company_name?: string | null
    organizer_bio?: string | null
    event_types?: Array<string> | null
    invited_by?: string | null
    social_media_links?: any | null
    organizer_requested_at?: any | null
    organizer_rejection_reason?: string | null
    total_events_attended?: number | null
    total_events_created?: number | null
    upcoming_events_count?: number | null
    total_achievements?: number | null
    dance_bonds_count?: number | null
    created_at?: any | null
    updated_at?: any | null
    last_active_at?: any | null
  }
}

export type CreateDanceBondMutationVariables = Exact<{
  userId: Scalars['String']['input']
}>

export type CreateDanceBondMutation = {
  __typename?: 'Mutation'
  createDanceBond: {
    __typename?: 'DanceBond'
    id: string
    user1_id: string
    user2_id: string
    bond_level?: number | null
    shared_sessions?: number | null
    created_at?: any | null
    updated_at?: any | null
    otherUser?: {
      __typename?: 'User'
      privy_id: string
      username?: string | null
      display_name?: string | null
      avatar_url?: string | null
      cover_image_url?: string | null
      bio?: string | null
      role?: UserRole | null
    } | null
  }
}

export type UpdateDanceBondMutationVariables = Exact<{
  userId: Scalars['String']['input']
  level: Scalars['Int']['input']
}>

export type UpdateDanceBondMutation = {
  __typename?: 'Mutation'
  updateDanceBond: {
    __typename?: 'DanceBond'
    id: string
    user1_id: string
    user2_id: string
    bond_level?: number | null
    shared_sessions?: number | null
    created_at?: any | null
    updated_at?: any | null
    otherUser?: {
      __typename?: 'User'
      privy_id: string
      username?: string | null
      display_name?: string | null
      avatar_url?: string | null
      cover_image_url?: string | null
      bio?: string | null
      role?: UserRole | null
    } | null
  }
}

export type GetEventsQueryVariables = Exact<{
  filter?: InputMaybe<EventFilterInput>
  pagination?: InputMaybe<PaginationInput>
  sortBy?: InputMaybe<EventSortBy>
}>

export type GetEventsQuery = {
  __typename?: 'Query'
  events: {
    __typename?: 'EventConnection'
    totalCount: number
    events: Array<{
      __typename?: 'Event'
      id: string
      title: string
      description?: string | null
      category?: EventCategory | null
      image_url?: string | null
      location_name: string
      location_address?: string | null
      location_city?: string | null
      location_latitude?: number | null
      location_longitude?: number | null
      facilitator_id?: string | null
      max_capacity?: number | null
      current_capacity?: number | null
      price_usd?: number | null
      price_danz?: number | null
      is_featured?: boolean | null
      skill_level?: SkillLevel | null
      is_virtual?: boolean | null
      virtual_link?: string | null
      requirements?: string | null
      tags?: Array<string> | null
      dance_styles?: Array<string> | null
      currency?: string | null
      start_date_time: any
      end_date_time: any
      created_at: any
      updated_at: any
      status?: EventStatus | null
      is_registered?: boolean | null
      user_registration_status?: RegistrationStatus | null
      distance?: number | null
      registration_count?: number | null
      facilitator?: {
        __typename?: 'User'
        privy_id: string
        username?: string | null
        display_name?: string | null
        avatar_url?: string | null
        cover_image_url?: string | null
        bio?: string | null
        role?: UserRole | null
        is_organizer_approved?: boolean | null
        company_name?: string | null
        organizer_bio?: string | null
        event_types?: Array<string> | null
        website?: string | null
        website_url?: string | null
        location?: string | null
        city?: string | null
        dance_styles?: Array<string> | null
        skill_level?: SkillLevel | null
      } | null
    }>
    pageInfo: {
      __typename?: 'PageInfo'
      hasNextPage: boolean
      hasPreviousPage: boolean
      startCursor?: string | null
      endCursor?: string | null
    }
  }
}

export type GetEventQueryVariables = Exact<{
  id: Scalars['ID']['input']
}>

export type GetEventQuery = {
  __typename?: 'Query'
  event?: {
    __typename?: 'Event'
    id: string
    title: string
    description?: string | null
    category?: EventCategory | null
    image_url?: string | null
    location_name: string
    location_address?: string | null
    location_city?: string | null
    location_latitude?: number | null
    location_longitude?: number | null
    facilitator_id?: string | null
    max_capacity?: number | null
    current_capacity?: number | null
    price_usd?: number | null
    price_danz?: number | null
    is_featured?: boolean | null
    skill_level?: SkillLevel | null
    is_virtual?: boolean | null
    virtual_link?: string | null
    requirements?: string | null
    tags?: Array<string> | null
    dance_styles?: Array<string> | null
    currency?: string | null
    start_date_time: any
    end_date_time: any
    created_at: any
    updated_at: any
    status?: EventStatus | null
    is_registered?: boolean | null
    user_registration_status?: RegistrationStatus | null
    distance?: number | null
    registration_count?: number | null
    participants?: Array<{
      __typename?: 'EventRegistration'
      id: string
      user_id: string
      status?: RegistrationStatus | null
      registration_date?: any | null
      payment_status?: PaymentStatus | null
      user?: {
        __typename?: 'User'
        privy_id: string
        username?: string | null
        display_name?: string | null
        avatar_url?: string | null
        cover_image_url?: string | null
        bio?: string | null
        role?: UserRole | null
      } | null
    }> | null
    facilitator?: {
      __typename?: 'User'
      privy_id: string
      username?: string | null
      display_name?: string | null
      avatar_url?: string | null
      cover_image_url?: string | null
      bio?: string | null
      role?: UserRole | null
      is_organizer_approved?: boolean | null
      company_name?: string | null
      organizer_bio?: string | null
      event_types?: Array<string> | null
      website?: string | null
      website_url?: string | null
      location?: string | null
      city?: string | null
      dance_styles?: Array<string> | null
      skill_level?: SkillLevel | null
    } | null
  } | null
}

export type GetEventsNearLocationQueryVariables = Exact<{
  latitude: Scalars['Float']['input']
  longitude: Scalars['Float']['input']
  radius?: InputMaybe<Scalars['Float']['input']>
}>

export type GetEventsNearLocationQuery = {
  __typename?: 'Query'
  events: {
    __typename?: 'EventConnection'
    totalCount: number
    events: Array<{
      __typename?: 'Event'
      id: string
      title: string
      description?: string | null
      category?: EventCategory | null
      image_url?: string | null
      location_name: string
      location_address?: string | null
      location_city?: string | null
      location_latitude?: number | null
      location_longitude?: number | null
      facilitator_id?: string | null
      max_capacity?: number | null
      current_capacity?: number | null
      price_usd?: number | null
      price_danz?: number | null
      is_featured?: boolean | null
      skill_level?: SkillLevel | null
      is_virtual?: boolean | null
      virtual_link?: string | null
      requirements?: string | null
      tags?: Array<string> | null
      dance_styles?: Array<string> | null
      currency?: string | null
      start_date_time: any
      end_date_time: any
      created_at: any
      updated_at: any
      status?: EventStatus | null
      is_registered?: boolean | null
      user_registration_status?: RegistrationStatus | null
      distance?: number | null
      registration_count?: number | null
      facilitator?: {
        __typename?: 'User'
        privy_id: string
        username?: string | null
        display_name?: string | null
        avatar_url?: string | null
        cover_image_url?: string | null
        bio?: string | null
        role?: UserRole | null
        is_organizer_approved?: boolean | null
        company_name?: string | null
        organizer_bio?: string | null
        event_types?: Array<string> | null
        website?: string | null
        website_url?: string | null
        location?: string | null
        city?: string | null
        dance_styles?: Array<string> | null
        skill_level?: SkillLevel | null
      } | null
    }>
    pageInfo: {
      __typename?: 'PageInfo'
      hasNextPage: boolean
      hasPreviousPage: boolean
      startCursor?: string | null
      endCursor?: string | null
    }
  }
}

export type GetMyRegisteredEventsQueryVariables = Exact<{ [key: string]: never }>

export type GetMyRegisteredEventsQuery = {
  __typename?: 'Query'
  events: {
    __typename?: 'EventConnection'
    totalCount: number
    events: Array<{
      __typename?: 'Event'
      id: string
      title: string
      description?: string | null
      category?: EventCategory | null
      image_url?: string | null
      location_name: string
      location_address?: string | null
      location_city?: string | null
      location_latitude?: number | null
      location_longitude?: number | null
      facilitator_id?: string | null
      max_capacity?: number | null
      current_capacity?: number | null
      price_usd?: number | null
      price_danz?: number | null
      is_featured?: boolean | null
      skill_level?: SkillLevel | null
      is_virtual?: boolean | null
      virtual_link?: string | null
      requirements?: string | null
      tags?: Array<string> | null
      dance_styles?: Array<string> | null
      currency?: string | null
      start_date_time: any
      end_date_time: any
      created_at: any
      updated_at: any
      status?: EventStatus | null
      is_registered?: boolean | null
      user_registration_status?: RegistrationStatus | null
      distance?: number | null
      registration_count?: number | null
      facilitator?: {
        __typename?: 'User'
        privy_id: string
        username?: string | null
        display_name?: string | null
        avatar_url?: string | null
        cover_image_url?: string | null
        bio?: string | null
        role?: UserRole | null
        is_organizer_approved?: boolean | null
        company_name?: string | null
        organizer_bio?: string | null
        event_types?: Array<string> | null
        website?: string | null
        website_url?: string | null
        location?: string | null
        city?: string | null
        dance_styles?: Array<string> | null
        skill_level?: SkillLevel | null
      } | null
    }>
    pageInfo: {
      __typename?: 'PageInfo'
      hasNextPage: boolean
      hasPreviousPage: boolean
      startCursor?: string | null
      endCursor?: string | null
    }
  }
}

export type GetMyCreatedEventsQueryVariables = Exact<{ [key: string]: never }>

export type GetMyCreatedEventsQuery = {
  __typename?: 'Query'
  events: {
    __typename?: 'EventConnection'
    totalCount: number
    events: Array<{
      __typename?: 'Event'
      id: string
      title: string
      description?: string | null
      category?: EventCategory | null
      image_url?: string | null
      location_name: string
      location_address?: string | null
      location_city?: string | null
      location_latitude?: number | null
      location_longitude?: number | null
      facilitator_id?: string | null
      max_capacity?: number | null
      current_capacity?: number | null
      price_usd?: number | null
      price_danz?: number | null
      is_featured?: boolean | null
      skill_level?: SkillLevel | null
      is_virtual?: boolean | null
      virtual_link?: string | null
      requirements?: string | null
      tags?: Array<string> | null
      dance_styles?: Array<string> | null
      currency?: string | null
      start_date_time: any
      end_date_time: any
      created_at: any
      updated_at: any
      status?: EventStatus | null
      is_registered?: boolean | null
      user_registration_status?: RegistrationStatus | null
      distance?: number | null
      registration_count?: number | null
      facilitator?: {
        __typename?: 'User'
        privy_id: string
        username?: string | null
        display_name?: string | null
        avatar_url?: string | null
        cover_image_url?: string | null
        bio?: string | null
        role?: UserRole | null
        is_organizer_approved?: boolean | null
        company_name?: string | null
        organizer_bio?: string | null
        event_types?: Array<string> | null
        website?: string | null
        website_url?: string | null
        location?: string | null
        city?: string | null
        dance_styles?: Array<string> | null
        skill_level?: SkillLevel | null
      } | null
    }>
    pageInfo: {
      __typename?: 'PageInfo'
      hasNextPage: boolean
      hasPreviousPage: boolean
      startCursor?: string | null
      endCursor?: string | null
    }
  }
}

export type GetOrganizerEventsQueryVariables = Exact<{
  organizerId: Scalars['String']['input']
}>

export type GetOrganizerEventsQuery = {
  __typename?: 'Query'
  events: {
    __typename?: 'EventConnection'
    totalCount: number
    events: Array<{
      __typename?: 'Event'
      id: string
      title: string
      description?: string | null
      category?: EventCategory | null
      image_url?: string | null
      location_name: string
      location_address?: string | null
      location_city?: string | null
      location_latitude?: number | null
      location_longitude?: number | null
      facilitator_id?: string | null
      max_capacity?: number | null
      current_capacity?: number | null
      price_usd?: number | null
      price_danz?: number | null
      is_featured?: boolean | null
      skill_level?: SkillLevel | null
      is_virtual?: boolean | null
      virtual_link?: string | null
      requirements?: string | null
      tags?: Array<string> | null
      dance_styles?: Array<string> | null
      currency?: string | null
      start_date_time: any
      end_date_time: any
      created_at: any
      updated_at: any
      status?: EventStatus | null
      is_registered?: boolean | null
      user_registration_status?: RegistrationStatus | null
      distance?: number | null
      registration_count?: number | null
      facilitator?: {
        __typename?: 'User'
        privy_id: string
        username?: string | null
        display_name?: string | null
        avatar_url?: string | null
        cover_image_url?: string | null
        bio?: string | null
        role?: UserRole | null
        is_organizer_approved?: boolean | null
        company_name?: string | null
        organizer_bio?: string | null
        event_types?: Array<string> | null
        website?: string | null
        website_url?: string | null
        location?: string | null
        city?: string | null
        dance_styles?: Array<string> | null
        skill_level?: SkillLevel | null
      } | null
    }>
    pageInfo: {
      __typename?: 'PageInfo'
      hasNextPage: boolean
      hasPreviousPage: boolean
      startCursor?: string | null
      endCursor?: string | null
    }
  }
}

export type GetPastEventsQueryVariables = Exact<{ [key: string]: never }>

export type GetPastEventsQuery = {
  __typename?: 'Query'
  events: {
    __typename?: 'EventConnection'
    totalCount: number
    events: Array<{
      __typename?: 'Event'
      id: string
      title: string
      description?: string | null
      category?: EventCategory | null
      image_url?: string | null
      location_name: string
      location_address?: string | null
      location_city?: string | null
      location_latitude?: number | null
      location_longitude?: number | null
      facilitator_id?: string | null
      max_capacity?: number | null
      current_capacity?: number | null
      price_usd?: number | null
      price_danz?: number | null
      is_featured?: boolean | null
      skill_level?: SkillLevel | null
      is_virtual?: boolean | null
      virtual_link?: string | null
      requirements?: string | null
      tags?: Array<string> | null
      dance_styles?: Array<string> | null
      currency?: string | null
      start_date_time: any
      end_date_time: any
      created_at: any
      updated_at: any
      status?: EventStatus | null
      is_registered?: boolean | null
      user_registration_status?: RegistrationStatus | null
      distance?: number | null
      registration_count?: number | null
      facilitator?: {
        __typename?: 'User'
        privy_id: string
        username?: string | null
        display_name?: string | null
        avatar_url?: string | null
        cover_image_url?: string | null
        bio?: string | null
        role?: UserRole | null
        is_organizer_approved?: boolean | null
        company_name?: string | null
        organizer_bio?: string | null
        event_types?: Array<string> | null
        website?: string | null
        website_url?: string | null
        location?: string | null
        city?: string | null
        dance_styles?: Array<string> | null
        skill_level?: SkillLevel | null
      } | null
    }>
    pageInfo: {
      __typename?: 'PageInfo'
      hasNextPage: boolean
      hasPreviousPage: boolean
      startCursor?: string | null
      endCursor?: string | null
    }
  }
}

export type GetEventRegistrationsQueryVariables = Exact<{
  eventId: Scalars['ID']['input']
  status?: InputMaybe<RegistrationStatus>
}>

export type GetEventRegistrationsQuery = {
  __typename?: 'Query'
  eventRegistrations: Array<{
    __typename?: 'EventRegistration'
    id: string
    event_id: string
    user_id: string
    status?: RegistrationStatus | null
    registration_date?: any | null
    payment_status?: PaymentStatus | null
    payment_amount?: number | null
    user?: {
      __typename?: 'User'
      privy_id: string
      username?: string | null
      display_name?: string | null
      avatar_url?: string | null
      cover_image_url?: string | null
      bio?: string | null
      role?: UserRole | null
    } | null
  }>
}

export type GetUploadUrlQueryVariables = Exact<{
  fileName: Scalars['String']['input']
  mimeType: MimeType
  uploadType: UploadType
}>

export type GetUploadUrlQuery = {
  __typename?: 'Query'
  getUploadUrl: {
    __typename?: 'UploadUrl'
    success: boolean
    uploadUrl: string
    fields: any
    key: string
    publicUrl: string
    expires: number
    maxSize: number
  }
}

export type GetMyProfileQueryVariables = Exact<{ [key: string]: never }>

export type GetMyProfileQuery = {
  __typename?: 'Query'
  me?: {
    __typename?: 'User'
    privy_id: string
    username?: string | null
    display_name?: string | null
    avatar_url?: string | null
    cover_image_url?: string | null
    bio?: string | null
    role?: UserRole | null
    location?: string | null
    city?: string | null
    latitude?: number | null
    longitude?: number | null
    website?: string | null
    website_url?: string | null
    instagram?: string | null
    tiktok?: string | null
    youtube?: string | null
    twitter?: string | null
    pronouns?: string | null
    dance_styles?: Array<string> | null
    skill_level?: SkillLevel | null
    favorite_music?: Array<string> | null
    age?: number | null
    is_public?: boolean | null
    allow_messages?: boolean | null
    show_location?: boolean | null
    notification_preferences?: any | null
    xp?: number | null
    level?: number | null
    subscription_tier?: string | null
    total_dance_time?: number | null
    total_sessions?: number | null
    longest_streak?: number | null
    is_organizer_approved?: boolean | null
    organizer_approved_by?: string | null
    organizer_approved_at?: any | null
    company_name?: string | null
    organizer_bio?: string | null
    event_types?: Array<string> | null
    invited_by?: string | null
    social_media_links?: any | null
    organizer_requested_at?: any | null
    organizer_rejection_reason?: string | null
    total_events_attended?: number | null
    total_events_created?: number | null
    upcoming_events_count?: number | null
    total_achievements?: number | null
    dance_bonds_count?: number | null
    created_at?: any | null
    updated_at?: any | null
    last_active_at?: any | null
  } | null
}

export type GetUserByIdQueryVariables = Exact<{
  id: Scalars['String']['input']
}>

export type GetUserByIdQuery = {
  __typename?: 'Query'
  user?: {
    __typename?: 'User'
    privy_id: string
    username?: string | null
    display_name?: string | null
    avatar_url?: string | null
    cover_image_url?: string | null
    bio?: string | null
    role?: UserRole | null
    location?: string | null
    city?: string | null
    latitude?: number | null
    longitude?: number | null
    website?: string | null
    website_url?: string | null
    instagram?: string | null
    tiktok?: string | null
    youtube?: string | null
    twitter?: string | null
    pronouns?: string | null
    dance_styles?: Array<string> | null
    skill_level?: SkillLevel | null
    favorite_music?: Array<string> | null
    age?: number | null
    is_public?: boolean | null
    allow_messages?: boolean | null
    show_location?: boolean | null
    notification_preferences?: any | null
    xp?: number | null
    level?: number | null
    subscription_tier?: string | null
    total_dance_time?: number | null
    total_sessions?: number | null
    longest_streak?: number | null
    is_organizer_approved?: boolean | null
    organizer_approved_by?: string | null
    organizer_approved_at?: any | null
    company_name?: string | null
    organizer_bio?: string | null
    event_types?: Array<string> | null
    invited_by?: string | null
    social_media_links?: any | null
    organizer_requested_at?: any | null
    organizer_rejection_reason?: string | null
    total_events_attended?: number | null
    total_events_created?: number | null
    upcoming_events_count?: number | null
    total_achievements?: number | null
    dance_bonds_count?: number | null
    created_at?: any | null
    updated_at?: any | null
    last_active_at?: any | null
  } | null
}

export type GetUsersQueryVariables = Exact<{
  filter?: InputMaybe<UserFilterInput>
  pagination?: InputMaybe<PaginationInput>
}>

export type GetUsersQuery = {
  __typename?: 'Query'
  users: {
    __typename?: 'UserConnection'
    totalCount: number
    users: Array<{
      __typename?: 'User'
      privy_id: string
      username?: string | null
      display_name?: string | null
      avatar_url?: string | null
      cover_image_url?: string | null
      bio?: string | null
      role?: UserRole | null
    }>
    pageInfo: {
      __typename?: 'PageInfo'
      hasNextPage: boolean
      hasPreviousPage: boolean
      startCursor?: string | null
      endCursor?: string | null
    }
  }
}

export type CheckUsernameQueryVariables = Exact<{
  username: Scalars['String']['input']
}>

export type CheckUsernameQuery = { __typename?: 'Query'; checkUsername: boolean }

export type GetMyDanceBondsQueryVariables = Exact<{ [key: string]: never }>

export type GetMyDanceBondsQuery = {
  __typename?: 'Query'
  myDanceBonds: Array<{
    __typename?: 'DanceBond'
    id: string
    user1_id: string
    user2_id: string
    bond_level?: number | null
    shared_sessions?: number | null
    created_at?: any | null
    updated_at?: any | null
    otherUser?: {
      __typename?: 'User'
      privy_id: string
      username?: string | null
      display_name?: string | null
      avatar_url?: string | null
      cover_image_url?: string | null
      bio?: string | null
      role?: UserRole | null
    } | null
  }>
}

export const EventBasicInfoFragmentDoc = gql`
    fragment EventBasicInfo on Event {
  id
  title
  description
  category
  image_url
  location_name
  location_address
  location_city
  location_latitude
  location_longitude
  start_date_time
  end_date_time
  price_usd
  price_danz
  skill_level
  is_virtual
  is_featured
  status
  registration_count
}
    `
export const UserOrganizerInfoFragmentDoc = gql`
    fragment UserOrganizerInfo on User {
  privy_id
  username
  display_name
  avatar_url
  cover_image_url
  bio
  role
  is_organizer_approved
  company_name
  organizer_bio
  event_types
  website
  website_url
  location
  city
  dance_styles
  skill_level
}
    `
export const EventFullInfoFragmentDoc = gql`
    fragment EventFullInfo on Event {
  id
  title
  description
  category
  image_url
  location_name
  location_address
  location_city
  location_latitude
  location_longitude
  facilitator_id
  facilitator {
    ...UserOrganizerInfo
  }
  max_capacity
  current_capacity
  price_usd
  price_danz
  is_featured
  skill_level
  is_virtual
  virtual_link
  requirements
  tags
  dance_styles
  currency
  start_date_time
  end_date_time
  created_at
  updated_at
  status
  is_registered
  user_registration_status
  distance
  registration_count
}
    ${UserOrganizerInfoFragmentDoc}`
export const UserBasicInfoFragmentDoc = gql`
    fragment UserBasicInfo on User {
  privy_id
  username
  display_name
  avatar_url
  cover_image_url
  bio
  role
}
    `
export const EventWithParticipantsFragmentDoc = gql`
    fragment EventWithParticipants on Event {
  ...EventFullInfo
  participants {
    id
    user_id
    status
    registration_date
    payment_status
    user {
      ...UserBasicInfo
    }
  }
}
    ${EventFullInfoFragmentDoc}
${UserBasicInfoFragmentDoc}`
export const UserFullInfoFragmentDoc = gql`
    fragment UserFullInfo on User {
  privy_id
  username
  display_name
  avatar_url
  cover_image_url
  bio
  role
  location
  city
  latitude
  longitude
  website
  website_url
  instagram
  tiktok
  youtube
  twitter
  pronouns
  dance_styles
  skill_level
  favorite_music
  age
  is_public
  allow_messages
  show_location
  notification_preferences
  xp
  level
  subscription_tier
  total_dance_time
  total_sessions
  longest_streak
  is_organizer_approved
  organizer_approved_by
  organizer_approved_at
  company_name
  organizer_bio
  event_types
  invited_by
  social_media_links
  organizer_requested_at
  organizer_rejection_reason
  total_events_attended
  total_events_created
  upcoming_events_count
  total_achievements
  dance_bonds_count
  created_at
  updated_at
  last_active_at
}
    `
export const CreateEventDocument = gql`
    mutation CreateEvent($input: CreateEventInput!) {
  createEvent(input: $input) {
    ...EventFullInfo
  }
}
    ${EventFullInfoFragmentDoc}`
export type CreateEventMutationFn = Apollo.MutationFunction<
  CreateEventMutation,
  CreateEventMutationVariables
>

/**
 * __useCreateEventMutation__
 *
 * To run a mutation, you first call `useCreateEventMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateEventMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createEventMutation, { data, loading, error }] = useCreateEventMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateEventMutation(
  baseOptions?: Apollo.MutationHookOptions<CreateEventMutation, CreateEventMutationVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useMutation<CreateEventMutation, CreateEventMutationVariables>(
    CreateEventDocument,
    options,
  )
}
export type CreateEventMutationHookResult = ReturnType<typeof useCreateEventMutation>
export type CreateEventMutationResult = Apollo.MutationResult<CreateEventMutation>
export type CreateEventMutationOptions = Apollo.BaseMutationOptions<
  CreateEventMutation,
  CreateEventMutationVariables
>
export const UpdateEventDocument = gql`
    mutation UpdateEvent($id: ID!, $input: UpdateEventInput!) {
  updateEvent(id: $id, input: $input) {
    ...EventFullInfo
  }
}
    ${EventFullInfoFragmentDoc}`
export type UpdateEventMutationFn = Apollo.MutationFunction<
  UpdateEventMutation,
  UpdateEventMutationVariables
>

/**
 * __useUpdateEventMutation__
 *
 * To run a mutation, you first call `useUpdateEventMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateEventMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateEventMutation, { data, loading, error }] = useUpdateEventMutation({
 *   variables: {
 *      id: // value for 'id'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateEventMutation(
  baseOptions?: Apollo.MutationHookOptions<UpdateEventMutation, UpdateEventMutationVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useMutation<UpdateEventMutation, UpdateEventMutationVariables>(
    UpdateEventDocument,
    options,
  )
}
export type UpdateEventMutationHookResult = ReturnType<typeof useUpdateEventMutation>
export type UpdateEventMutationResult = Apollo.MutationResult<UpdateEventMutation>
export type UpdateEventMutationOptions = Apollo.BaseMutationOptions<
  UpdateEventMutation,
  UpdateEventMutationVariables
>
export const DeleteEventDocument = gql`
    mutation DeleteEvent($id: ID!) {
  deleteEvent(id: $id) {
    success
    message
  }
}
    `
export type DeleteEventMutationFn = Apollo.MutationFunction<
  DeleteEventMutation,
  DeleteEventMutationVariables
>

/**
 * __useDeleteEventMutation__
 *
 * To run a mutation, you first call `useDeleteEventMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteEventMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteEventMutation, { data, loading, error }] = useDeleteEventMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteEventMutation(
  baseOptions?: Apollo.MutationHookOptions<DeleteEventMutation, DeleteEventMutationVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useMutation<DeleteEventMutation, DeleteEventMutationVariables>(
    DeleteEventDocument,
    options,
  )
}
export type DeleteEventMutationHookResult = ReturnType<typeof useDeleteEventMutation>
export type DeleteEventMutationResult = Apollo.MutationResult<DeleteEventMutation>
export type DeleteEventMutationOptions = Apollo.BaseMutationOptions<
  DeleteEventMutation,
  DeleteEventMutationVariables
>
export const RegisterForEventDocument = gql`
    mutation RegisterForEvent($eventId: ID!, $notes: String) {
  registerForEvent(eventId: $eventId, notes: $notes) {
    id
    event_id
    user_id
    status
    registration_date
    payment_status
    payment_amount
    event {
      ...EventBasicInfo
    }
    user {
      ...UserBasicInfo
    }
  }
}
    ${EventBasicInfoFragmentDoc}
${UserBasicInfoFragmentDoc}`
export type RegisterForEventMutationFn = Apollo.MutationFunction<
  RegisterForEventMutation,
  RegisterForEventMutationVariables
>

/**
 * __useRegisterForEventMutation__
 *
 * To run a mutation, you first call `useRegisterForEventMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRegisterForEventMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [registerForEventMutation, { data, loading, error }] = useRegisterForEventMutation({
 *   variables: {
 *      eventId: // value for 'eventId'
 *      notes: // value for 'notes'
 *   },
 * });
 */
export function useRegisterForEventMutation(
  baseOptions?: Apollo.MutationHookOptions<
    RegisterForEventMutation,
    RegisterForEventMutationVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useMutation<RegisterForEventMutation, RegisterForEventMutationVariables>(
    RegisterForEventDocument,
    options,
  )
}
export type RegisterForEventMutationHookResult = ReturnType<typeof useRegisterForEventMutation>
export type RegisterForEventMutationResult = Apollo.MutationResult<RegisterForEventMutation>
export type RegisterForEventMutationOptions = Apollo.BaseMutationOptions<
  RegisterForEventMutation,
  RegisterForEventMutationVariables
>
export const CancelEventRegistrationDocument = gql`
    mutation CancelEventRegistration($eventId: ID!) {
  cancelEventRegistration(eventId: $eventId) {
    success
    message
  }
}
    `
export type CancelEventRegistrationMutationFn = Apollo.MutationFunction<
  CancelEventRegistrationMutation,
  CancelEventRegistrationMutationVariables
>

/**
 * __useCancelEventRegistrationMutation__
 *
 * To run a mutation, you first call `useCancelEventRegistrationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCancelEventRegistrationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [cancelEventRegistrationMutation, { data, loading, error }] = useCancelEventRegistrationMutation({
 *   variables: {
 *      eventId: // value for 'eventId'
 *   },
 * });
 */
export function useCancelEventRegistrationMutation(
  baseOptions?: Apollo.MutationHookOptions<
    CancelEventRegistrationMutation,
    CancelEventRegistrationMutationVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useMutation<
    CancelEventRegistrationMutation,
    CancelEventRegistrationMutationVariables
  >(CancelEventRegistrationDocument, options)
}
export type CancelEventRegistrationMutationHookResult = ReturnType<
  typeof useCancelEventRegistrationMutation
>
export type CancelEventRegistrationMutationResult =
  Apollo.MutationResult<CancelEventRegistrationMutation>
export type CancelEventRegistrationMutationOptions = Apollo.BaseMutationOptions<
  CancelEventRegistrationMutation,
  CancelEventRegistrationMutationVariables
>
export const CheckInParticipantDocument = gql`
    mutation CheckInParticipant($eventId: ID!, $userId: String!) {
  checkInParticipant(eventId: $eventId, userId: $userId) {
    id
    checked_in
    check_in_time
  }
}
    `
export type CheckInParticipantMutationFn = Apollo.MutationFunction<
  CheckInParticipantMutation,
  CheckInParticipantMutationVariables
>

/**
 * __useCheckInParticipantMutation__
 *
 * To run a mutation, you first call `useCheckInParticipantMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCheckInParticipantMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [checkInParticipantMutation, { data, loading, error }] = useCheckInParticipantMutation({
 *   variables: {
 *      eventId: // value for 'eventId'
 *      userId: // value for 'userId'
 *   },
 * });
 */
export function useCheckInParticipantMutation(
  baseOptions?: Apollo.MutationHookOptions<
    CheckInParticipantMutation,
    CheckInParticipantMutationVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useMutation<CheckInParticipantMutation, CheckInParticipantMutationVariables>(
    CheckInParticipantDocument,
    options,
  )
}
export type CheckInParticipantMutationHookResult = ReturnType<typeof useCheckInParticipantMutation>
export type CheckInParticipantMutationResult = Apollo.MutationResult<CheckInParticipantMutation>
export type CheckInParticipantMutationOptions = Apollo.BaseMutationOptions<
  CheckInParticipantMutation,
  CheckInParticipantMutationVariables
>
export const UpdateProfileDocument = gql`
    mutation UpdateProfile($input: UpdateProfileInput!) {
  updateProfile(input: $input) {
    ...UserFullInfo
  }
}
    ${UserFullInfoFragmentDoc}`
export type UpdateProfileMutationFn = Apollo.MutationFunction<
  UpdateProfileMutation,
  UpdateProfileMutationVariables
>

/**
 * __useUpdateProfileMutation__
 *
 * To run a mutation, you first call `useUpdateProfileMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateProfileMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateProfileMutation, { data, loading, error }] = useUpdateProfileMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateProfileMutation(
  baseOptions?: Apollo.MutationHookOptions<UpdateProfileMutation, UpdateProfileMutationVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useMutation<UpdateProfileMutation, UpdateProfileMutationVariables>(
    UpdateProfileDocument,
    options,
  )
}
export type UpdateProfileMutationHookResult = ReturnType<typeof useUpdateProfileMutation>
export type UpdateProfileMutationResult = Apollo.MutationResult<UpdateProfileMutation>
export type UpdateProfileMutationOptions = Apollo.BaseMutationOptions<
  UpdateProfileMutation,
  UpdateProfileMutationVariables
>
export const CreateDanceBondDocument = gql`
    mutation CreateDanceBond($userId: String!) {
  createDanceBond(userId: $userId) {
    id
    user1_id
    user2_id
    bond_level
    shared_sessions
    created_at
    updated_at
    otherUser {
      ...UserBasicInfo
    }
  }
}
    ${UserBasicInfoFragmentDoc}`
export type CreateDanceBondMutationFn = Apollo.MutationFunction<
  CreateDanceBondMutation,
  CreateDanceBondMutationVariables
>

/**
 * __useCreateDanceBondMutation__
 *
 * To run a mutation, you first call `useCreateDanceBondMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateDanceBondMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createDanceBondMutation, { data, loading, error }] = useCreateDanceBondMutation({
 *   variables: {
 *      userId: // value for 'userId'
 *   },
 * });
 */
export function useCreateDanceBondMutation(
  baseOptions?: Apollo.MutationHookOptions<
    CreateDanceBondMutation,
    CreateDanceBondMutationVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useMutation<CreateDanceBondMutation, CreateDanceBondMutationVariables>(
    CreateDanceBondDocument,
    options,
  )
}
export type CreateDanceBondMutationHookResult = ReturnType<typeof useCreateDanceBondMutation>
export type CreateDanceBondMutationResult = Apollo.MutationResult<CreateDanceBondMutation>
export type CreateDanceBondMutationOptions = Apollo.BaseMutationOptions<
  CreateDanceBondMutation,
  CreateDanceBondMutationVariables
>
export const UpdateDanceBondDocument = gql`
    mutation UpdateDanceBond($userId: String!, $level: Int!) {
  updateDanceBond(userId: $userId, level: $level) {
    id
    user1_id
    user2_id
    bond_level
    shared_sessions
    created_at
    updated_at
    otherUser {
      ...UserBasicInfo
    }
  }
}
    ${UserBasicInfoFragmentDoc}`
export type UpdateDanceBondMutationFn = Apollo.MutationFunction<
  UpdateDanceBondMutation,
  UpdateDanceBondMutationVariables
>

/**
 * __useUpdateDanceBondMutation__
 *
 * To run a mutation, you first call `useUpdateDanceBondMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateDanceBondMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateDanceBondMutation, { data, loading, error }] = useUpdateDanceBondMutation({
 *   variables: {
 *      userId: // value for 'userId'
 *      level: // value for 'level'
 *   },
 * });
 */
export function useUpdateDanceBondMutation(
  baseOptions?: Apollo.MutationHookOptions<
    UpdateDanceBondMutation,
    UpdateDanceBondMutationVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useMutation<UpdateDanceBondMutation, UpdateDanceBondMutationVariables>(
    UpdateDanceBondDocument,
    options,
  )
}
export type UpdateDanceBondMutationHookResult = ReturnType<typeof useUpdateDanceBondMutation>
export type UpdateDanceBondMutationResult = Apollo.MutationResult<UpdateDanceBondMutation>
export type UpdateDanceBondMutationOptions = Apollo.BaseMutationOptions<
  UpdateDanceBondMutation,
  UpdateDanceBondMutationVariables
>
export const GetEventsDocument = gql`
    query GetEvents($filter: EventFilterInput, $pagination: PaginationInput, $sortBy: EventSortBy) {
  events(filter: $filter, pagination: $pagination, sortBy: $sortBy) {
    events {
      ...EventFullInfo
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
    totalCount
  }
}
    ${EventFullInfoFragmentDoc}`

/**
 * __useGetEventsQuery__
 *
 * To run a query within a React component, call `useGetEventsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetEventsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetEventsQuery({
 *   variables: {
 *      filter: // value for 'filter'
 *      pagination: // value for 'pagination'
 *      sortBy: // value for 'sortBy'
 *   },
 * });
 */
export function useGetEventsQuery(
  baseOptions?: Apollo.QueryHookOptions<GetEventsQuery, GetEventsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetEventsQuery, GetEventsQueryVariables>(GetEventsDocument, options)
}
export function useGetEventsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<GetEventsQuery, GetEventsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetEventsQuery, GetEventsQueryVariables>(GetEventsDocument, options)
}
export function useGetEventsSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<GetEventsQuery, GetEventsQueryVariables>,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetEventsQuery, GetEventsQueryVariables>(
    GetEventsDocument,
    options,
  )
}
export type GetEventsQueryHookResult = ReturnType<typeof useGetEventsQuery>
export type GetEventsLazyQueryHookResult = ReturnType<typeof useGetEventsLazyQuery>
export type GetEventsSuspenseQueryHookResult = ReturnType<typeof useGetEventsSuspenseQuery>
export type GetEventsQueryResult = Apollo.QueryResult<GetEventsQuery, GetEventsQueryVariables>
export const GetEventDocument = gql`
    query GetEvent($id: ID!) {
  event(id: $id) {
    ...EventWithParticipants
  }
}
    ${EventWithParticipantsFragmentDoc}`

/**
 * __useGetEventQuery__
 *
 * To run a query within a React component, call `useGetEventQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetEventQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetEventQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useGetEventQuery(
  baseOptions: Apollo.QueryHookOptions<GetEventQuery, GetEventQueryVariables> &
    ({ variables: GetEventQueryVariables; skip?: boolean } | { skip: boolean }),
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetEventQuery, GetEventQueryVariables>(GetEventDocument, options)
}
export function useGetEventLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<GetEventQuery, GetEventQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetEventQuery, GetEventQueryVariables>(GetEventDocument, options)
}
export function useGetEventSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<GetEventQuery, GetEventQueryVariables>,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetEventQuery, GetEventQueryVariables>(GetEventDocument, options)
}
export type GetEventQueryHookResult = ReturnType<typeof useGetEventQuery>
export type GetEventLazyQueryHookResult = ReturnType<typeof useGetEventLazyQuery>
export type GetEventSuspenseQueryHookResult = ReturnType<typeof useGetEventSuspenseQuery>
export type GetEventQueryResult = Apollo.QueryResult<GetEventQuery, GetEventQueryVariables>
export const GetEventsNearLocationDocument = gql`
    query GetEventsNearLocation($latitude: Float!, $longitude: Float!, $radius: Float) {
  events(
    filter: {nearLocation: {latitude: $latitude, longitude: $longitude, radius: $radius}, status: upcoming}
  ) {
    events {
      ...EventFullInfo
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
    totalCount
  }
}
    ${EventFullInfoFragmentDoc}`

/**
 * __useGetEventsNearLocationQuery__
 *
 * To run a query within a React component, call `useGetEventsNearLocationQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetEventsNearLocationQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetEventsNearLocationQuery({
 *   variables: {
 *      latitude: // value for 'latitude'
 *      longitude: // value for 'longitude'
 *      radius: // value for 'radius'
 *   },
 * });
 */
export function useGetEventsNearLocationQuery(
  baseOptions: Apollo.QueryHookOptions<
    GetEventsNearLocationQuery,
    GetEventsNearLocationQueryVariables
  > &
    ({ variables: GetEventsNearLocationQueryVariables; skip?: boolean } | { skip: boolean }),
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetEventsNearLocationQuery, GetEventsNearLocationQueryVariables>(
    GetEventsNearLocationDocument,
    options,
  )
}
export function useGetEventsNearLocationLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    GetEventsNearLocationQuery,
    GetEventsNearLocationQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetEventsNearLocationQuery, GetEventsNearLocationQueryVariables>(
    GetEventsNearLocationDocument,
    options,
  )
}
export function useGetEventsNearLocationSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<
        GetEventsNearLocationQuery,
        GetEventsNearLocationQueryVariables
      >,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetEventsNearLocationQuery, GetEventsNearLocationQueryVariables>(
    GetEventsNearLocationDocument,
    options,
  )
}
export type GetEventsNearLocationQueryHookResult = ReturnType<typeof useGetEventsNearLocationQuery>
export type GetEventsNearLocationLazyQueryHookResult = ReturnType<
  typeof useGetEventsNearLocationLazyQuery
>
export type GetEventsNearLocationSuspenseQueryHookResult = ReturnType<
  typeof useGetEventsNearLocationSuspenseQuery
>
export type GetEventsNearLocationQueryResult = Apollo.QueryResult<
  GetEventsNearLocationQuery,
  GetEventsNearLocationQueryVariables
>
export const GetMyRegisteredEventsDocument = gql`
    query GetMyRegisteredEvents {
  events(filter: {registered_by_me: true}) {
    events {
      ...EventFullInfo
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
    totalCount
  }
}
    ${EventFullInfoFragmentDoc}`

/**
 * __useGetMyRegisteredEventsQuery__
 *
 * To run a query within a React component, call `useGetMyRegisteredEventsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMyRegisteredEventsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMyRegisteredEventsQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetMyRegisteredEventsQuery(
  baseOptions?: Apollo.QueryHookOptions<
    GetMyRegisteredEventsQuery,
    GetMyRegisteredEventsQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetMyRegisteredEventsQuery, GetMyRegisteredEventsQueryVariables>(
    GetMyRegisteredEventsDocument,
    options,
  )
}
export function useGetMyRegisteredEventsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    GetMyRegisteredEventsQuery,
    GetMyRegisteredEventsQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetMyRegisteredEventsQuery, GetMyRegisteredEventsQueryVariables>(
    GetMyRegisteredEventsDocument,
    options,
  )
}
export function useGetMyRegisteredEventsSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<
        GetMyRegisteredEventsQuery,
        GetMyRegisteredEventsQueryVariables
      >,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetMyRegisteredEventsQuery, GetMyRegisteredEventsQueryVariables>(
    GetMyRegisteredEventsDocument,
    options,
  )
}
export type GetMyRegisteredEventsQueryHookResult = ReturnType<typeof useGetMyRegisteredEventsQuery>
export type GetMyRegisteredEventsLazyQueryHookResult = ReturnType<
  typeof useGetMyRegisteredEventsLazyQuery
>
export type GetMyRegisteredEventsSuspenseQueryHookResult = ReturnType<
  typeof useGetMyRegisteredEventsSuspenseQuery
>
export type GetMyRegisteredEventsQueryResult = Apollo.QueryResult<
  GetMyRegisteredEventsQuery,
  GetMyRegisteredEventsQueryVariables
>
export const GetMyCreatedEventsDocument = gql`
    query GetMyCreatedEvents {
  events(filter: {created_by_me: true}) {
    events {
      ...EventFullInfo
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
    totalCount
  }
}
    ${EventFullInfoFragmentDoc}`

/**
 * __useGetMyCreatedEventsQuery__
 *
 * To run a query within a React component, call `useGetMyCreatedEventsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMyCreatedEventsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMyCreatedEventsQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetMyCreatedEventsQuery(
  baseOptions?: Apollo.QueryHookOptions<GetMyCreatedEventsQuery, GetMyCreatedEventsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetMyCreatedEventsQuery, GetMyCreatedEventsQueryVariables>(
    GetMyCreatedEventsDocument,
    options,
  )
}
export function useGetMyCreatedEventsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    GetMyCreatedEventsQuery,
    GetMyCreatedEventsQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetMyCreatedEventsQuery, GetMyCreatedEventsQueryVariables>(
    GetMyCreatedEventsDocument,
    options,
  )
}
export function useGetMyCreatedEventsSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<GetMyCreatedEventsQuery, GetMyCreatedEventsQueryVariables>,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetMyCreatedEventsQuery, GetMyCreatedEventsQueryVariables>(
    GetMyCreatedEventsDocument,
    options,
  )
}
export type GetMyCreatedEventsQueryHookResult = ReturnType<typeof useGetMyCreatedEventsQuery>
export type GetMyCreatedEventsLazyQueryHookResult = ReturnType<
  typeof useGetMyCreatedEventsLazyQuery
>
export type GetMyCreatedEventsSuspenseQueryHookResult = ReturnType<
  typeof useGetMyCreatedEventsSuspenseQuery
>
export type GetMyCreatedEventsQueryResult = Apollo.QueryResult<
  GetMyCreatedEventsQuery,
  GetMyCreatedEventsQueryVariables
>
export const GetOrganizerEventsDocument = gql`
    query GetOrganizerEvents($organizerId: String!) {
  events(filter: {facilitator_id: $organizerId}) {
    events {
      ...EventFullInfo
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
    totalCount
  }
}
    ${EventFullInfoFragmentDoc}`

/**
 * __useGetOrganizerEventsQuery__
 *
 * To run a query within a React component, call `useGetOrganizerEventsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetOrganizerEventsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetOrganizerEventsQuery({
 *   variables: {
 *      organizerId: // value for 'organizerId'
 *   },
 * });
 */
export function useGetOrganizerEventsQuery(
  baseOptions: Apollo.QueryHookOptions<GetOrganizerEventsQuery, GetOrganizerEventsQueryVariables> &
    ({ variables: GetOrganizerEventsQueryVariables; skip?: boolean } | { skip: boolean }),
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetOrganizerEventsQuery, GetOrganizerEventsQueryVariables>(
    GetOrganizerEventsDocument,
    options,
  )
}
export function useGetOrganizerEventsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    GetOrganizerEventsQuery,
    GetOrganizerEventsQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetOrganizerEventsQuery, GetOrganizerEventsQueryVariables>(
    GetOrganizerEventsDocument,
    options,
  )
}
export function useGetOrganizerEventsSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<GetOrganizerEventsQuery, GetOrganizerEventsQueryVariables>,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetOrganizerEventsQuery, GetOrganizerEventsQueryVariables>(
    GetOrganizerEventsDocument,
    options,
  )
}
export type GetOrganizerEventsQueryHookResult = ReturnType<typeof useGetOrganizerEventsQuery>
export type GetOrganizerEventsLazyQueryHookResult = ReturnType<
  typeof useGetOrganizerEventsLazyQuery
>
export type GetOrganizerEventsSuspenseQueryHookResult = ReturnType<
  typeof useGetOrganizerEventsSuspenseQuery
>
export type GetOrganizerEventsQueryResult = Apollo.QueryResult<
  GetOrganizerEventsQuery,
  GetOrganizerEventsQueryVariables
>
export const GetPastEventsDocument = gql`
    query GetPastEvents {
  events(filter: {status: past}) {
    events {
      ...EventFullInfo
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
    totalCount
  }
}
    ${EventFullInfoFragmentDoc}`

/**
 * __useGetPastEventsQuery__
 *
 * To run a query within a React component, call `useGetPastEventsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetPastEventsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetPastEventsQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetPastEventsQuery(
  baseOptions?: Apollo.QueryHookOptions<GetPastEventsQuery, GetPastEventsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetPastEventsQuery, GetPastEventsQueryVariables>(
    GetPastEventsDocument,
    options,
  )
}
export function useGetPastEventsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<GetPastEventsQuery, GetPastEventsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetPastEventsQuery, GetPastEventsQueryVariables>(
    GetPastEventsDocument,
    options,
  )
}
export function useGetPastEventsSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<GetPastEventsQuery, GetPastEventsQueryVariables>,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetPastEventsQuery, GetPastEventsQueryVariables>(
    GetPastEventsDocument,
    options,
  )
}
export type GetPastEventsQueryHookResult = ReturnType<typeof useGetPastEventsQuery>
export type GetPastEventsLazyQueryHookResult = ReturnType<typeof useGetPastEventsLazyQuery>
export type GetPastEventsSuspenseQueryHookResult = ReturnType<typeof useGetPastEventsSuspenseQuery>
export type GetPastEventsQueryResult = Apollo.QueryResult<
  GetPastEventsQuery,
  GetPastEventsQueryVariables
>
export const GetEventRegistrationsDocument = gql`
    query GetEventRegistrations($eventId: ID!, $status: RegistrationStatus) {
  eventRegistrations(eventId: $eventId, status: $status) {
    id
    event_id
    user_id
    status
    registration_date
    payment_status
    payment_amount
    user {
      ...UserBasicInfo
    }
  }
}
    ${UserBasicInfoFragmentDoc}`

/**
 * __useGetEventRegistrationsQuery__
 *
 * To run a query within a React component, call `useGetEventRegistrationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetEventRegistrationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetEventRegistrationsQuery({
 *   variables: {
 *      eventId: // value for 'eventId'
 *      status: // value for 'status'
 *   },
 * });
 */
export function useGetEventRegistrationsQuery(
  baseOptions: Apollo.QueryHookOptions<
    GetEventRegistrationsQuery,
    GetEventRegistrationsQueryVariables
  > &
    ({ variables: GetEventRegistrationsQueryVariables; skip?: boolean } | { skip: boolean }),
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetEventRegistrationsQuery, GetEventRegistrationsQueryVariables>(
    GetEventRegistrationsDocument,
    options,
  )
}
export function useGetEventRegistrationsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    GetEventRegistrationsQuery,
    GetEventRegistrationsQueryVariables
  >,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetEventRegistrationsQuery, GetEventRegistrationsQueryVariables>(
    GetEventRegistrationsDocument,
    options,
  )
}
export function useGetEventRegistrationsSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<
        GetEventRegistrationsQuery,
        GetEventRegistrationsQueryVariables
      >,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetEventRegistrationsQuery, GetEventRegistrationsQueryVariables>(
    GetEventRegistrationsDocument,
    options,
  )
}
export type GetEventRegistrationsQueryHookResult = ReturnType<typeof useGetEventRegistrationsQuery>
export type GetEventRegistrationsLazyQueryHookResult = ReturnType<
  typeof useGetEventRegistrationsLazyQuery
>
export type GetEventRegistrationsSuspenseQueryHookResult = ReturnType<
  typeof useGetEventRegistrationsSuspenseQuery
>
export type GetEventRegistrationsQueryResult = Apollo.QueryResult<
  GetEventRegistrationsQuery,
  GetEventRegistrationsQueryVariables
>
export const GetUploadUrlDocument = gql`
    query GetUploadUrl($fileName: String!, $mimeType: MimeType!, $uploadType: UploadType!) {
  getUploadUrl(fileName: $fileName, mimeType: $mimeType, uploadType: $uploadType) {
    success
    uploadUrl
    fields
    key
    publicUrl
    expires
    maxSize
  }
}
    `

/**
 * __useGetUploadUrlQuery__
 *
 * To run a query within a React component, call `useGetUploadUrlQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUploadUrlQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUploadUrlQuery({
 *   variables: {
 *      fileName: // value for 'fileName'
 *      mimeType: // value for 'mimeType'
 *      uploadType: // value for 'uploadType'
 *   },
 * });
 */
export function useGetUploadUrlQuery(
  baseOptions: Apollo.QueryHookOptions<GetUploadUrlQuery, GetUploadUrlQueryVariables> &
    ({ variables: GetUploadUrlQueryVariables; skip?: boolean } | { skip: boolean }),
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetUploadUrlQuery, GetUploadUrlQueryVariables>(
    GetUploadUrlDocument,
    options,
  )
}
export function useGetUploadUrlLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<GetUploadUrlQuery, GetUploadUrlQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetUploadUrlQuery, GetUploadUrlQueryVariables>(
    GetUploadUrlDocument,
    options,
  )
}
export function useGetUploadUrlSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<GetUploadUrlQuery, GetUploadUrlQueryVariables>,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetUploadUrlQuery, GetUploadUrlQueryVariables>(
    GetUploadUrlDocument,
    options,
  )
}
export type GetUploadUrlQueryHookResult = ReturnType<typeof useGetUploadUrlQuery>
export type GetUploadUrlLazyQueryHookResult = ReturnType<typeof useGetUploadUrlLazyQuery>
export type GetUploadUrlSuspenseQueryHookResult = ReturnType<typeof useGetUploadUrlSuspenseQuery>
export type GetUploadUrlQueryResult = Apollo.QueryResult<
  GetUploadUrlQuery,
  GetUploadUrlQueryVariables
>
export const GetMyProfileDocument = gql`
    query GetMyProfile {
  me {
    ...UserFullInfo
  }
}
    ${UserFullInfoFragmentDoc}`

/**
 * __useGetMyProfileQuery__
 *
 * To run a query within a React component, call `useGetMyProfileQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMyProfileQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMyProfileQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetMyProfileQuery(
  baseOptions?: Apollo.QueryHookOptions<GetMyProfileQuery, GetMyProfileQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetMyProfileQuery, GetMyProfileQueryVariables>(
    GetMyProfileDocument,
    options,
  )
}
export function useGetMyProfileLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<GetMyProfileQuery, GetMyProfileQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetMyProfileQuery, GetMyProfileQueryVariables>(
    GetMyProfileDocument,
    options,
  )
}
export function useGetMyProfileSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<GetMyProfileQuery, GetMyProfileQueryVariables>,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetMyProfileQuery, GetMyProfileQueryVariables>(
    GetMyProfileDocument,
    options,
  )
}
export type GetMyProfileQueryHookResult = ReturnType<typeof useGetMyProfileQuery>
export type GetMyProfileLazyQueryHookResult = ReturnType<typeof useGetMyProfileLazyQuery>
export type GetMyProfileSuspenseQueryHookResult = ReturnType<typeof useGetMyProfileSuspenseQuery>
export type GetMyProfileQueryResult = Apollo.QueryResult<
  GetMyProfileQuery,
  GetMyProfileQueryVariables
>
export const GetUserByIdDocument = gql`
    query GetUserById($id: String!) {
  user(id: $id) {
    ...UserFullInfo
  }
}
    ${UserFullInfoFragmentDoc}`

/**
 * __useGetUserByIdQuery__
 *
 * To run a query within a React component, call `useGetUserByIdQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUserByIdQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUserByIdQuery({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useGetUserByIdQuery(
  baseOptions: Apollo.QueryHookOptions<GetUserByIdQuery, GetUserByIdQueryVariables> &
    ({ variables: GetUserByIdQueryVariables; skip?: boolean } | { skip: boolean }),
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetUserByIdQuery, GetUserByIdQueryVariables>(GetUserByIdDocument, options)
}
export function useGetUserByIdLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<GetUserByIdQuery, GetUserByIdQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetUserByIdQuery, GetUserByIdQueryVariables>(
    GetUserByIdDocument,
    options,
  )
}
export function useGetUserByIdSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<GetUserByIdQuery, GetUserByIdQueryVariables>,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetUserByIdQuery, GetUserByIdQueryVariables>(
    GetUserByIdDocument,
    options,
  )
}
export type GetUserByIdQueryHookResult = ReturnType<typeof useGetUserByIdQuery>
export type GetUserByIdLazyQueryHookResult = ReturnType<typeof useGetUserByIdLazyQuery>
export type GetUserByIdSuspenseQueryHookResult = ReturnType<typeof useGetUserByIdSuspenseQuery>
export type GetUserByIdQueryResult = Apollo.QueryResult<GetUserByIdQuery, GetUserByIdQueryVariables>
export const GetUsersDocument = gql`
    query GetUsers($filter: UserFilterInput, $pagination: PaginationInput) {
  users(filter: $filter, pagination: $pagination) {
    users {
      ...UserBasicInfo
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
    totalCount
  }
}
    ${UserBasicInfoFragmentDoc}`

/**
 * __useGetUsersQuery__
 *
 * To run a query within a React component, call `useGetUsersQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUsersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUsersQuery({
 *   variables: {
 *      filter: // value for 'filter'
 *      pagination: // value for 'pagination'
 *   },
 * });
 */
export function useGetUsersQuery(
  baseOptions?: Apollo.QueryHookOptions<GetUsersQuery, GetUsersQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetUsersQuery, GetUsersQueryVariables>(GetUsersDocument, options)
}
export function useGetUsersLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<GetUsersQuery, GetUsersQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetUsersQuery, GetUsersQueryVariables>(GetUsersDocument, options)
}
export function useGetUsersSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<GetUsersQuery, GetUsersQueryVariables>,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetUsersQuery, GetUsersQueryVariables>(GetUsersDocument, options)
}
export type GetUsersQueryHookResult = ReturnType<typeof useGetUsersQuery>
export type GetUsersLazyQueryHookResult = ReturnType<typeof useGetUsersLazyQuery>
export type GetUsersSuspenseQueryHookResult = ReturnType<typeof useGetUsersSuspenseQuery>
export type GetUsersQueryResult = Apollo.QueryResult<GetUsersQuery, GetUsersQueryVariables>
export const CheckUsernameDocument = gql`
    query CheckUsername($username: String!) {
  checkUsername(username: $username)
}
    `

/**
 * __useCheckUsernameQuery__
 *
 * To run a query within a React component, call `useCheckUsernameQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckUsernameQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckUsernameQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useCheckUsernameQuery(
  baseOptions: Apollo.QueryHookOptions<CheckUsernameQuery, CheckUsernameQueryVariables> &
    ({ variables: CheckUsernameQueryVariables; skip?: boolean } | { skip: boolean }),
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<CheckUsernameQuery, CheckUsernameQueryVariables>(
    CheckUsernameDocument,
    options,
  )
}
export function useCheckUsernameLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<CheckUsernameQuery, CheckUsernameQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<CheckUsernameQuery, CheckUsernameQueryVariables>(
    CheckUsernameDocument,
    options,
  )
}
export function useCheckUsernameSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<CheckUsernameQuery, CheckUsernameQueryVariables>,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<CheckUsernameQuery, CheckUsernameQueryVariables>(
    CheckUsernameDocument,
    options,
  )
}
export type CheckUsernameQueryHookResult = ReturnType<typeof useCheckUsernameQuery>
export type CheckUsernameLazyQueryHookResult = ReturnType<typeof useCheckUsernameLazyQuery>
export type CheckUsernameSuspenseQueryHookResult = ReturnType<typeof useCheckUsernameSuspenseQuery>
export type CheckUsernameQueryResult = Apollo.QueryResult<
  CheckUsernameQuery,
  CheckUsernameQueryVariables
>
export const GetMyDanceBondsDocument = gql`
    query GetMyDanceBonds {
  myDanceBonds {
    id
    user1_id
    user2_id
    bond_level
    shared_sessions
    created_at
    updated_at
    otherUser {
      ...UserBasicInfo
    }
  }
}
    ${UserBasicInfoFragmentDoc}`

/**
 * __useGetMyDanceBondsQuery__
 *
 * To run a query within a React component, call `useGetMyDanceBondsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMyDanceBondsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMyDanceBondsQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetMyDanceBondsQuery(
  baseOptions?: Apollo.QueryHookOptions<GetMyDanceBondsQuery, GetMyDanceBondsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<GetMyDanceBondsQuery, GetMyDanceBondsQueryVariables>(
    GetMyDanceBondsDocument,
    options,
  )
}
export function useGetMyDanceBondsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<GetMyDanceBondsQuery, GetMyDanceBondsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<GetMyDanceBondsQuery, GetMyDanceBondsQueryVariables>(
    GetMyDanceBondsDocument,
    options,
  )
}
export function useGetMyDanceBondsSuspenseQuery(
  baseOptions?:
    | Apollo.SkipToken
    | Apollo.SuspenseQueryHookOptions<GetMyDanceBondsQuery, GetMyDanceBondsQueryVariables>,
) {
  const options =
    baseOptions === Apollo.skipToken ? baseOptions : { ...defaultOptions, ...baseOptions }
  return Apollo.useSuspenseQuery<GetMyDanceBondsQuery, GetMyDanceBondsQueryVariables>(
    GetMyDanceBondsDocument,
    options,
  )
}
export type GetMyDanceBondsQueryHookResult = ReturnType<typeof useGetMyDanceBondsQuery>
export type GetMyDanceBondsLazyQueryHookResult = ReturnType<typeof useGetMyDanceBondsLazyQuery>
export type GetMyDanceBondsSuspenseQueryHookResult = ReturnType<
  typeof useGetMyDanceBondsSuspenseQuery
>
export type GetMyDanceBondsQueryResult = Apollo.QueryResult<
  GetMyDanceBondsQuery,
  GetMyDanceBondsQueryVariables
>

export interface PossibleTypesResultData {
  possibleTypes: {
    [key: string]: string[]
  }
}
const result: PossibleTypesResultData = {
  possibleTypes: {},
}
export default result
