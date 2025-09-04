import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  LoginResponse,
  VerifyTokenResponse,
  LogoutResponse,
  GetProfileResponse,
  UpdateProfileResponse,
  DeleteAccountResponse,
  CheckUsernameResponse,
  GetUserByUsernameResponse,
  ProfileResponse,
  WalletResponse,
  DanzTransactionResponse,
  UpdateStreakResponse,
  EventResponse,
  EventListResponse,
  EventParticipantsResponse,
  EventRegistrationResponse,
  FeedResponse,
  PostResponse,
  AchievementResponse,
  NotificationResponse,
  NotificationUpdateResponse,
  DanceBondResponse,
  SingleDanceBondResponse,
  ProfileData,
  WalletData,
  EventData,
  FeedPost,
  Achievement,
  Notification
} from '../types/api';

import { Platform } from 'react-native';

const ENV = process.env.NODE_ENV || 'local';

// Handle different URLs for Android emulator and physical devices
const getLocalUrl = () => {
  if (Platform.OS === 'android') {
    // Android emulator uses 10.0.2.2 to access host machine's localhost
    return 'http://10.0.2.2:8080';
  }
  // iOS simulator and web can use localhost
  return 'http://localhost:8080';
};

const API_URLS = {
  local: process.env.EXPO_PUBLIC_API_URL_LOCAL || getLocalUrl(),
  development: process.env.EXPO_PUBLIC_API_URL_DEV || '',
  production: process.env.EXPO_PUBLIC_API_URL_PROD || '',
};

const API_BASE_URL = API_URLS[ENV as keyof typeof API_URLS] || API_URLS.local;

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('privy_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('privy_token');
    }
    return Promise.reject(error);
  }
);

interface ApiConfig {
  headers?: Record<string, string | undefined>;
  [key: string]: unknown;
}

const apiWithAuth = async <T = unknown>(method: string, url: string, data?: unknown, config?: ApiConfig): Promise<T> => {
  const token = await AsyncStorage.getItem('privy_token');
  const headers = {
    ...config?.headers,
    Authorization: token ? `Bearer ${token}` : undefined,
  };
  
  const response = await api.request<T>({
    method,
    url,
    data,
    ...config,
    headers,
  });
  
  return response.data;
};

export const authAPI = {
  login: async (token: string): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/api/auth/login', {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  verifyToken: async (token: string): Promise<VerifyTokenResponse> => {
    const response = await api.post<VerifyTokenResponse>('/api/auth/verify', {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  logout: async (): Promise<LogoutResponse> => {
    const response = await api.post<LogoutResponse>('/api/auth/logout');
    return response.data;
  },
};

export const userAPI = {
  getProfile: async (): Promise<GetProfileResponse> => {
    return apiWithAuth<GetProfileResponse>('GET', '/api/users/profile');
  },

  updateProfile: async (data: {
    username?: string;
    display_name?: string;
    bio?: string;
    avatar_url?: string;
  }): Promise<UpdateProfileResponse> => {
    return apiWithAuth<UpdateProfileResponse>('PUT', '/api/users/profile', data);
  },

  deleteAccount: async (): Promise<DeleteAccountResponse> => {
    return apiWithAuth<DeleteAccountResponse>('DELETE', '/api/users/account');
  },

  checkUsername: async (username: string): Promise<CheckUsernameResponse> => {
    return apiWithAuth<CheckUsernameResponse>('GET', `/api/users/username/${username}/check`);
  },

  getUserByUsername: async (username: string): Promise<GetUserByUsernameResponse> => {
    return apiWithAuth<GetUserByUsernameResponse>('GET', `/api/users/username/${username}`);
  },
};

export const profileAPI = {
  getProfile: async (userId: string): Promise<ProfileResponse> => {
    return apiWithAuth<ProfileResponse>('GET', `/api/profiles/${userId}`);
  },

  createProfile: async (profileData: Partial<ProfileData>): Promise<ProfileResponse> => {
    return apiWithAuth<ProfileResponse>('POST', '/api/profiles', profileData);
  },

  updateProfile: async (userId: string, updates: Partial<ProfileData>): Promise<ProfileResponse> => {
    return apiWithAuth<ProfileResponse>('PUT', `/api/profiles/${userId}`, updates);
  },

  deleteProfile: async (userId: string): Promise<ProfileResponse> => {
    return apiWithAuth<ProfileResponse>('DELETE', `/api/profiles/${userId}`);
  },

  getByUsername: async (username: string): Promise<ProfileResponse> => {
    return apiWithAuth<ProfileResponse>('GET', `/api/profiles/username/${username}`);
  },

  searchProfiles: async (query: string, filters?: Record<string, unknown>): Promise<ProfileResponse> => {
    return apiWithAuth<ProfileResponse>('POST', '/api/profiles/search', { query, filters });
  },
};

export const walletAPI = {
  getWallet: async (userId: string): Promise<WalletResponse> => {
    return apiWithAuth<WalletResponse>('GET', `/api/wallets/${userId}`);
  },

  createWallet: async (walletData: Partial<WalletData>): Promise<WalletResponse> => {
    return apiWithAuth<WalletResponse>('POST', '/api/wallets', walletData);
  },

  updateWallet: async (userId: string, updates: Partial<WalletData>): Promise<WalletResponse> => {
    return apiWithAuth<WalletResponse>('PUT', `/api/wallets/${userId}`, updates);
  },

  addDanz: async (userId: string, amount: number, reason: string): Promise<DanzTransactionResponse> => {
    return apiWithAuth<DanzTransactionResponse>('POST', `/api/wallets/${userId}/add-danz`, { amount, reason });
  },

  spendDanz: async (userId: string, amount: number, reason: string): Promise<DanzTransactionResponse> => {
    return apiWithAuth<DanzTransactionResponse>('POST', `/api/wallets/${userId}/spend-danz`, { amount, reason });
  },

  updateStreak: async (userId: string): Promise<UpdateStreakResponse> => {
    return apiWithAuth<UpdateStreakResponse>('POST', `/api/wallets/${userId}/update-streak`);
  },
};

export const eventAPI = {
  getEvents: async (params?: {
    status?: string;
    category?: string;
    facilitator_id?: string;
    limit?: number;
    offset?: number;
  }): Promise<EventListResponse> => {
    const queryString = params ? new URLSearchParams(params as Record<string, string>).toString() : '';
    return apiWithAuth<EventListResponse>('GET', `/api/events${queryString ? `?${queryString}` : ''}`);
  },

  getEvent: async (eventId: string): Promise<EventResponse> => {
    return apiWithAuth<EventResponse>('GET', `/api/events/${eventId}`);
  },

  createEvent: async (eventData: Partial<EventData>): Promise<EventResponse> => {
    return apiWithAuth<EventResponse>('POST', '/api/events', eventData);
  },

  updateEvent: async (eventId: string, updates: Partial<EventData>): Promise<EventResponse> => {
    return apiWithAuth<EventResponse>('PUT', `/api/events/${eventId}`, updates);
  },

  deleteEvent: async (eventId: string): Promise<EventResponse> => {
    return apiWithAuth<EventResponse>('DELETE', `/api/events/${eventId}`);
  },

  getParticipants: async (eventId: string): Promise<EventParticipantsResponse> => {
    return apiWithAuth<EventParticipantsResponse>('GET', `/api/events/${eventId}/participants`);
  },

  registerForEvent: async (eventId: string, userId: string, paymentMethod: string): Promise<EventRegistrationResponse> => {
    return apiWithAuth<EventRegistrationResponse>('POST', `/api/events/${eventId}/register`, { userId, paymentMethod });
  },

  unregisterFromEvent: async (eventId: string, userId: string): Promise<EventRegistrationResponse> => {
    return apiWithAuth<EventRegistrationResponse>('POST', `/api/events/${eventId}/unregister`, { userId });
  },

  checkInToEvent: async (eventId: string, userId: string): Promise<EventRegistrationResponse> => {
    return apiWithAuth<EventRegistrationResponse>('POST', `/api/events/${eventId}/checkin`, { userId });
  },
};

export const feedAPI = {
  getFeedPosts: async (params?: {
    limit?: number;
    offset?: number;
    userId?: string;
  }): Promise<FeedResponse> => {
    const queryString = params ? new URLSearchParams(params as Record<string, string>).toString() : '';
    return apiWithAuth<FeedResponse>('GET', `/api/feed${queryString ? `?${queryString}` : ''}`);
  },

  getPost: async (postId: string): Promise<PostResponse> => {
    return apiWithAuth<PostResponse>('GET', `/api/feed/${postId}`);
  },

  createPost: async (postData: Partial<FeedPost>): Promise<PostResponse> => {
    return apiWithAuth<PostResponse>('POST', '/api/feed', postData);
  },

  updatePost: async (postId: string, updates: Partial<FeedPost>): Promise<PostResponse> => {
    return apiWithAuth<PostResponse>('PUT', `/api/feed/${postId}`, updates);
  },

  deletePost: async (postId: string): Promise<PostResponse> => {
    return apiWithAuth<PostResponse>('DELETE', `/api/feed/${postId}`);
  },

  likePost: async (postId: string): Promise<PostResponse> => {
    return apiWithAuth<PostResponse>('POST', `/api/feed/${postId}/like`);
  },

  unlikePost: async (postId: string): Promise<PostResponse> => {
    return apiWithAuth<PostResponse>('POST', `/api/feed/${postId}/unlike`);
  },
};

export const achievementAPI = {
  getAchievements: async (userId: string): Promise<AchievementResponse> => {
    return apiWithAuth<AchievementResponse>('GET', `/api/achievements/${userId}`);
  },

  createAchievement: async (achievementData: Partial<Achievement>): Promise<AchievementResponse> => {
    return apiWithAuth<AchievementResponse>('POST', '/api/achievements', achievementData);
  },

  checkAchievement: async (userId: string, achievementType: string): Promise<AchievementResponse> => {
    return apiWithAuth<AchievementResponse>('GET', `/api/achievements/${userId}/check/${achievementType}`);
  },
};

export const notificationAPI = {
  getNotifications: async (userId: string, unreadOnly?: boolean): Promise<NotificationResponse> => {
    const params = unreadOnly ? '?unreadOnly=true' : '';
    return apiWithAuth<NotificationResponse>('GET', `/api/notifications/${userId}${params}`);
  },

  createNotification: async (notificationData: Partial<Notification>): Promise<NotificationUpdateResponse> => {
    return apiWithAuth<NotificationUpdateResponse>('POST', '/api/notifications', notificationData);
  },

  markAsRead: async (notificationId: string): Promise<NotificationUpdateResponse> => {
    return apiWithAuth<NotificationUpdateResponse>('PUT', `/api/notifications/${notificationId}/read`);
  },

  markAllAsRead: async (userId: string): Promise<NotificationResponse> => {
    return apiWithAuth<NotificationResponse>('PUT', `/api/notifications/${userId}/read-all`);
  },

  deleteNotification: async (notificationId: string): Promise<NotificationUpdateResponse> => {
    return apiWithAuth<NotificationUpdateResponse>('DELETE', `/api/notifications/${notificationId}`);
  },

  clearAll: async (userId: string): Promise<NotificationResponse> => {
    return apiWithAuth<NotificationResponse>('DELETE', `/api/notifications/${userId}/clear-all`);
  },
};

export const danceBondAPI = {
  getBonds: async (userId: string): Promise<DanceBondResponse> => {
    return apiWithAuth<DanceBondResponse>('GET', `/api/dance-bonds/${userId}`);
  },

  getBond: async (userId1: string, userId2: string): Promise<SingleDanceBondResponse> => {
    return apiWithAuth<SingleDanceBondResponse>('GET', `/api/dance-bonds/${userId1}/${userId2}`);
  },

  createBond: async (user1_id: string, user2_id: string): Promise<SingleDanceBondResponse> => {
    return apiWithAuth<SingleDanceBondResponse>('POST', '/api/dance-bonds', { user1_id, user2_id });
  },

  increaseBondLevel: async (bondId: string, increaseBy?: number): Promise<SingleDanceBondResponse> => {
    return apiWithAuth<SingleDanceBondResponse>('PUT', `/api/dance-bonds/${bondId}/increase`, { increaseBy });
  },

  deleteBond: async (bondId: string): Promise<{ success: boolean }> => {
    return apiWithAuth<{ success: boolean }>('DELETE', `/api/dance-bonds/${bondId}`);
  },
};

export default {
  auth: authAPI,
  user: userAPI,
  profile: profileAPI,
  wallet: walletAPI,
  event: eventAPI,
  feed: feedAPI,
  achievement: achievementAPI,
  notification: notificationAPI,
  danceBond: danceBondAPI,
};