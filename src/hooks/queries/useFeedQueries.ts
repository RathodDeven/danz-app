import { 
  useQuery, 
  useMutation, 
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
  useInfiniteQuery,
  UseInfiniteQueryOptions
} from '@tanstack/react-query'
import { useApiClient } from '../useApiClient'
import { queryKeys } from '@/lib/queryClient'
import Toast from 'react-native-toast-message'

// Types
export interface FeedPost {
  id: string
  user_id: string
  user?: {
    privy_id: string
    username?: string
    display_name?: string
    avatar_url?: string
  }
  content: string
  media_urls?: string[]
  media_type?: 'image' | 'video'
  likes_count: number
  comments_count: number
  shares_count: number
  is_liked?: boolean
  is_shared?: boolean
  tags?: string[]
  location?: string
  created_at: string
  updated_at: string
  comments?: Comment[]
}

export interface Comment {
  id: string
  post_id: string
  user_id: string
  user?: {
    privy_id: string
    username?: string
    display_name?: string
    avatar_url?: string
  }
  content: string
  likes_count: number
  is_liked?: boolean
  created_at: string
}

export interface CreatePostData {
  content: string
  media_urls?: string[]
  media_type?: 'image' | 'video'
  tags?: string[]
  location?: string
}

export interface CreateCommentData {
  content: string
}

// Query Hooks

// Get feed posts with infinite scroll
export const useFeedPosts = (
  filters?: { tag?: string; user_id?: string },
  options?: Omit<UseInfiniteQueryOptions<{ posts: FeedPost[]; hasMore: boolean }, Error>, 'queryKey' | 'queryFn'>
) => {
  const api = useApiClient()
  
  return useInfiniteQuery({
    queryKey: queryKeys.feedPosts(filters),
    queryFn: ({ pageParam = 0 }) => 
      api.get<{ posts: FeedPost[]; hasMore: boolean }>('/api/feed', {
        params: { ...filters, offset: pageParam, limit: 10 }
      }),
    getNextPageParam: (lastPage, pages) => {
      if (!lastPage.hasMore) return undefined
      return pages.length * 10 // Offset for next page
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
    ...options,
  })
}

// Get single feed post
export const useFeedPost = (
  postId: string,
  options?: Omit<UseQueryOptions<{ post: FeedPost }, Error>, 'queryKey' | 'queryFn'>
) => {
  const api = useApiClient()
  
  return useQuery({
    queryKey: queryKeys.feedPost(postId),
    queryFn: () => api.get<{ post: FeedPost }>(`/api/feed/${postId}`),
    enabled: !!postId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  })
}

// Get user's feed posts
export const useUserFeedPosts = (
  userId: string,
  options?: Omit<UseQueryOptions<{ posts: FeedPost[] }, Error>, 'queryKey' | 'queryFn'>
) => {
  const api = useApiClient()
  
  return useQuery({
    queryKey: queryKeys.userFeedPosts(userId),
    queryFn: () => api.get<{ posts: FeedPost[] }>(`/api/feed/user/${userId}`),
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes
    ...options,
  })
}

// Mutation Hooks

// Create feed post
export const useCreatePost = (
  options?: UseMutationOptions<{ post: FeedPost }, Error, CreatePostData>
) => {
  const api = useApiClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: CreatePostData) => 
      api.post<{ post: FeedPost }>('/api/feed', data),
    onSuccess: (data) => {
      // Invalidate feed queries to show new post
      queryClient.invalidateQueries({ queryKey: queryKeys.feedPosts() })
      
      // Invalidate user's posts
      if (data.post.user_id) {
        queryClient.invalidateQueries({ 
          queryKey: queryKeys.userFeedPosts(data.post.user_id) 
        })
      }
      
      Toast.show({
        type: 'success',
        text1: 'Posted!',
        text2: 'Your post has been shared',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Post Failed',
        text2: error.message || 'Could not create post',
      })
    },
    ...options,
  })
}

// Update feed post
export const useUpdatePost = (
  options?: UseMutationOptions<{ post: FeedPost }, Error, { id: string; data: Partial<CreatePostData> }>
) => {
  const api = useApiClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, data }) => 
      api.put<{ post: FeedPost }>(`/api/feed/${id}`, data),
    onSuccess: (data, variables) => {
      // Update specific post in cache
      queryClient.setQueryData(queryKeys.feedPost(variables.id), data)
      
      // Invalidate feed lists
      queryClient.invalidateQueries({ queryKey: queryKeys.feedPosts() })
      
      // Invalidate user's posts
      if (data.post.user_id) {
        queryClient.invalidateQueries({ 
          queryKey: queryKeys.userFeedPosts(data.post.user_id) 
        })
      }
      
      Toast.show({
        type: 'success',
        text1: 'Post Updated',
        text2: 'Your changes have been saved',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: error.message || 'Could not update post',
      })
    },
    ...options,
  })
}

// Delete feed post
export const useDeletePost = (
  options?: UseMutationOptions<{ message: string }, Error, string>
) => {
  const api = useApiClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (postId: string) => 
      api.delete<{ message: string }>(`/api/feed/${postId}`),
    onSuccess: (_, postId) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: queryKeys.feedPost(postId) })
      
      // Invalidate feed lists
      queryClient.invalidateQueries({ queryKey: queryKeys.feedPosts() })
      queryClient.invalidateQueries({ queryKey: queryKeys.userFeedPosts() })
      
      Toast.show({
        type: 'success',
        text1: 'Post Deleted',
        text2: 'The post has been removed',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Delete Failed',
        text2: error.message || 'Could not delete post',
      })
    },
    ...options,
  })
}

// Like post
export const useLikePost = (
  options?: UseMutationOptions<{ message: string }, Error, string>
) => {
  const api = useApiClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (postId: string) => 
      api.post<{ message: string }>(`/api/feed/${postId}/like`),
    onMutate: async (postId) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: queryKeys.feedPost(postId) })
      
      const previousData = queryClient.getQueryData(queryKeys.feedPost(postId))
      
      queryClient.setQueryData(queryKeys.feedPost(postId), (old: any) => ({
        ...old,
        post: {
          ...old?.post,
          is_liked: true,
          likes_count: (old?.post?.likes_count || 0) + 1
        }
      }))
      
      return { previousData }
    },
    onError: (err, postId, context) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(queryKeys.feedPost(postId), context.previousData)
      }
    },
    onSettled: (_, __, postId) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: queryKeys.feedPost(postId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.feedPosts() })
    },
    ...options,
  })
}

// Unlike post
export const useUnlikePost = (
  options?: UseMutationOptions<{ message: string }, Error, string>
) => {
  const api = useApiClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (postId: string) => 
      api.delete<{ message: string }>(`/api/feed/${postId}/like`),
    onMutate: async (postId) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: queryKeys.feedPost(postId) })
      
      const previousData = queryClient.getQueryData(queryKeys.feedPost(postId))
      
      queryClient.setQueryData(queryKeys.feedPost(postId), (old: any) => ({
        ...old,
        post: {
          ...old?.post,
          is_liked: false,
          likes_count: Math.max((old?.post?.likes_count || 1) - 1, 0)
        }
      }))
      
      return { previousData }
    },
    onError: (err, postId, context) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(queryKeys.feedPost(postId), context.previousData)
      }
    },
    onSettled: (_, __, postId) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: queryKeys.feedPost(postId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.feedPosts() })
    },
    ...options,
  })
}

// Add comment
export const useAddComment = (
  options?: UseMutationOptions<{ comment: Comment }, Error, { postId: string; data: CreateCommentData }>
) => {
  const api = useApiClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ postId, data }) => 
      api.post<{ comment: Comment }>(`/api/feed/${postId}/comments`, data),
    onSuccess: (_, variables) => {
      // Invalidate post to show new comment
      queryClient.invalidateQueries({ queryKey: queryKeys.feedPost(variables.postId) })
      
      // Update comment count in feed lists
      queryClient.invalidateQueries({ queryKey: queryKeys.feedPosts() })
      
      Toast.show({
        type: 'success',
        text1: 'Comment Added',
        text2: 'Your comment has been posted',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Comment Failed',
        text2: error.message || 'Could not add comment',
      })
    },
    ...options,
  })
}

// Delete comment
export const useDeleteComment = (
  options?: UseMutationOptions<{ message: string }, Error, { postId: string; commentId: string }>
) => {
  const api = useApiClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ postId, commentId }) => 
      api.delete<{ message: string }>(`/api/feed/${postId}/comments/${commentId}`),
    onSuccess: (_, variables) => {
      // Invalidate post to remove comment
      queryClient.invalidateQueries({ queryKey: queryKeys.feedPost(variables.postId) })
      
      // Update comment count in feed lists
      queryClient.invalidateQueries({ queryKey: queryKeys.feedPosts() })
      
      Toast.show({
        type: 'success',
        text1: 'Comment Deleted',
        text2: 'The comment has been removed',
      })
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Delete Failed',
        text2: error.message || 'Could not delete comment',
      })
    },
    ...options,
  })
}