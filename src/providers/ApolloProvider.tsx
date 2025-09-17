import { ApolloClient, ApolloLink, InMemoryCache } from '@apollo/client'
import { CombinedGraphQLErrors } from '@apollo/client/errors'
import { SetContextLink } from '@apollo/client/link/context'
import { ErrorLink } from '@apollo/client/link/error'
import { HttpLink } from '@apollo/client/link/http'
import { ApolloProvider as ApolloProviderBase } from '@apollo/client/react'
import { usePrivy } from '@privy-io/expo'
import type React from 'react'
import { useMemo } from 'react'
import Toast from 'react-native-toast-message'
import { API_BASE_URL } from '../config/api'

// Cache configuration with proper field policies
const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        events: {
          // Use all filter and sort arguments as cache keys
          keyArgs: ['filter', 'sortBy', 'organizerId'],
          merge(existing, incoming, { args }) {
            // Always replace on refresh or initial fetch
            if (!existing || args?.pagination?.offset === 0) {
              return incoming
            }

            // Only concatenate for pagination (infinite scroll)
            if (args?.pagination?.offset > 0) {
              // Create a map to avoid duplicates
              const existingEventsMap = new Map()
              ;(existing.events || []).forEach((event: any) => {
                existingEventsMap.set(event.id || event.__ref, event)
              })

              // Add new events, avoiding duplicates
              (incoming.events || []).forEach((event: any) => {
                const eventId = event.id || event.__ref
                if (!existingEventsMap.has(eventId)) {
                  existingEventsMap.set(eventId, event)
                }
              })

              return {
                ...incoming,
                events: Array.from(existingEventsMap.values()),
              }
            }

            return incoming
          },
        },
        users: {
          keyArgs: ['filter'],
          merge(existing, incoming, { args }) {
            if (!existing) return incoming
            if (args?.pagination?.offset === 0) return incoming

            return {
              ...incoming,
              users: [...(existing.users || []), ...(incoming.users || [])],
            }
          },
        },
      },
    },
    User: {
      keyFields: ['privy_id'],
    },
    Event: {
      keyFields: ['id'],
      fields: {
        is_registered: {
          // This field is user-specific, so we need to handle it specially
          read(existing) {
            return existing ?? false
          },
        },
      },
    },
    EventRegistration: {
      keyFields: ['id'],
    },
    DanceBond: {
      keyFields: ['id'],
    },
  },
})

interface ApolloProviderProps {
  children: React.ReactNode
}

export const ApolloProvider: React.FC<ApolloProviderProps> = ({ children }) => {
  const { getAccessToken } = usePrivy()

  const client = useMemo(() => {
    // HTTP link for GraphQL endpoint
    const httpLink = new HttpLink({
      uri: `${API_BASE_URL}/graphql`,
    })

    // Authentication link
    const authLink = new SetContextLink(async (prevContext) => {
      try {
        const token = await getAccessToken()
        console.log('Retrieved auth token for Apollo:', token )
        return {
          headers: {
            ...prevContext.headers,
            authorization: token ? `Bearer ${token}` : '',
          },
        }
      } catch (error) {
        console.warn('Failed to get auth token:', error)
        return { headers: prevContext.headers }
      }
    })

    // Error handling link
    const errorLink = new ErrorLink(({ error }) => {
      // Check if it's a GraphQL error with errors array
      if (CombinedGraphQLErrors.is(error)) {
        error.errors.forEach(({ message, locations, path, extensions }: any) => {
          console.error(
            `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`,
          )

          // Show user-friendly error messages
          if (extensions?.code === 'UNAUTHENTICATED') {
            Toast.show({
              type: 'error',
              text1: 'Authentication Required',
              text2: 'Please log in to continue',
            })
          } else if (extensions?.code === 'FORBIDDEN') {
            Toast.show({
              type: 'error',
              text1: 'Access Denied',
              text2: 'You do not have permission to perform this action',
            })
          }
        })
      } else {
        // It's a network error
        console.error(`[Network error]: ${error}`)

        // Only show network error toast for non-401 errors
        if ('statusCode' in error && (error as any).statusCode !== 401) {
          Toast.show({
            type: 'error',
            text1: 'Network Error',
            text2: 'Please check your connection and try again',
          })
        }
      }
    })

    // Create Apollo Client
    return new ApolloClient({
      link: ApolloLink.from([errorLink, authLink, httpLink]),
      cache,
      defaultOptions: {
        watchQuery: {
          fetchPolicy: 'cache-and-network',
          errorPolicy: 'all',
        },
        query: {
          fetchPolicy: 'cache-first',
          errorPolicy: 'all',
        },
        mutate: {
          errorPolicy: 'all',
        },
      },
    })
  }, [getAccessToken])

  return <ApolloProviderBase client={client}>{children}</ApolloProviderBase>
}

// Export cache for direct manipulation if needed
export { cache }
