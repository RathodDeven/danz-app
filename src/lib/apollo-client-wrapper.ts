/**
 * Apollo Client Wrapper
 * This file provides a compatibility layer for Apollo Client v4 with GraphQL Codegen
 */

// Import hooks from the React entry point
export {
  useQuery,
  useLazyQuery,
  useMutation,
  useSubscription,
  useSuspenseQuery,
} from '@apollo/client'

// Import and re-export types
export type {
  QueryResult,
  MutationResult as MutationResultType,
  SubscriptionResult,
  QueryHookOptions,
  LazyQueryHookOptions,
  MutationHookOptions,
  SubscriptionHookOptions,
  MutationFunction,
  MutationFunctionOptions,
  MutationTuple,
  LazyQueryExecFunction,
  LazyQueryResultTuple,
} from '@apollo/client'

// Re-export gql
export { gql } from '@apollo/client'

// Type aliases for codegen compatibility
export type BaseMutationOptions<TData = any, TVariables = any> = import('@apollo/client').MutationHookOptions<TData, TVariables>
export type MutationResult<TData = any> = import('@apollo/client').MutationResult<TData>

// Create namespace for compatibility
export const Apollo = {
  useQuery,
  useLazyQuery,
  useMutation,
  useSubscription,
  useSuspenseQuery,
} as const

export default Apollo