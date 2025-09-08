# Migration Guide: Using TanStack Query Hooks

## Overview
We've implemented TanStack Query for better API state management. This eliminates the need for manual refresh params and provides automatic caching, background refetching, and optimistic updates.

## Key Benefits
1. **No more refresh params** - Data automatically updates when needed
2. **Automatic caching** - Reduces unnecessary API calls
3. **Background refetching** - Keeps data fresh
4. **Loading/error states** - Built-in state management
5. **Optimistic updates** - Instant UI feedback

## How to Update Screens

### Example: EventDetailsScreen

#### Before (Old Way):
```typescript
const EventDetailsScreen = ({ route, navigation }) => {
  const { eventId, refresh } = route.params
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchEvent()
  }, [refresh])

  const fetchEvent = async () => {
    try {
      setLoading(true)
      const response = await eventAPI.getEvent(eventId)
      setEvent(response.event)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async () => {
    try {
      await eventAPI.registerForEvent(eventId)
      // Navigate back with refresh param
      navigation.navigate('EventDetails', { 
        eventId, 
        refresh: Date.now() 
      })
    } catch (err) {
      console.error(err)
    }
  }
  
  // ... rest of component
}
```

#### After (New Way with TanStack Query):
```typescript
import { useEvent, useRegisterForEvent } from '@/hooks/queries/useEventQueries'

const EventDetailsScreen = ({ route, navigation }) => {
  const { eventId } = route.params // No need for refresh param!
  
  // Fetch event data
  const { 
    data, 
    isLoading, 
    error, 
    refetch 
  } = useEvent(eventId)
  
  // Register mutation
  const registerMutation = useRegisterForEvent({
    onSuccess: () => {
      // Data automatically updates, no navigation needed!
      // Just show success feedback
    }
  })

  const handleRegister = () => {
    registerMutation.mutate(eventId)
  }

  if (isLoading) return <LoadingScreen />
  if (error) return <ErrorScreen error={error} />
  
  const event = data?.event
  
  // ... rest of component
}
```

### Example: EditEventScreen

#### Before:
```typescript
const EditEventScreen = ({ route, navigation }) => {
  const { eventId } = route.params
  const [saving, setSaving] = useState(false)

  const handleSave = async (updates) => {
    try {
      setSaving(true)
      await eventAPI.updateEvent(eventId, updates)
      // Navigate back with refresh
      navigation.navigate('EventDetails', { 
        eventId, 
        refresh: Date.now() 
      })
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }
}
```

#### After:
```typescript
import { useEvent, useUpdateEvent } from '@/hooks/queries/useEventQueries'

const EditEventScreen = ({ route, navigation }) => {
  const { eventId } = route.params
  
  // Get current event data
  const { data } = useEvent(eventId)
  
  // Update mutation
  const updateMutation = useUpdateEvent({
    onSuccess: () => {
      // Cache is automatically updated
      // Navigate back normally
      navigation.goBack()
    }
  })

  const handleSave = (updates) => {
    updateMutation.mutate({ 
      id: eventId, 
      data: updates 
    })
  }
  
  // ... rest of component
}
```

## Available Event Hooks

### Query Hooks (for fetching data):
- `useEvents(filters?)` - Get all events with optional filters
- `useEvent(eventId)` - Get single event details
- `useUserEvents()` - Get user's registered events
- `useMyCreatedEvents()` - Get events created by user
- `usePastEvents()` - Get past events

### Mutation Hooks (for modifying data):
- `useCreateEvent()` - Create new event
- `useUpdateEvent()` - Update existing event
- `useDeleteEvent()` - Delete event
- `useRegisterForEvent()` - Register for event
- `useCancelRegistration()` - Cancel registration

## Key Patterns

### 1. No More Refresh Parameters
Remove all `refresh` params from navigation:
```typescript
// Old
navigation.navigate('Screen', { id, refresh: Date.now() })

// New
navigation.navigate('Screen', { id })
```

### 2. Automatic Cache Invalidation
When you update/create/delete, related queries automatically refetch:
```typescript
const createMutation = useCreateEvent({
  onSuccess: () => {
    // These queries are automatically invalidated:
    // - Events list
    // - My created events
    // No manual refetch needed!
  }
})
```

### 3. Loading States
```typescript
const { data, isLoading, isFetching, isError } = useEvent(id)

// isLoading: First load
// isFetching: Any fetch (including background)
// isError: Error occurred
```

### 4. Manual Refetch (if needed)
```typescript
const { refetch } = useEvent(id)

// Pull to refresh
<RefreshControl 
  refreshing={isFetching}
  onRefresh={refetch}
/>
```

### 5. Optimistic Updates
Mutations show success immediately while request happens in background:
```typescript
const registerMutation = useRegisterForEvent()
// UI updates immediately, rolls back if error
```

## Migration Checklist

For each screen using API calls:

1. [ ] Remove useState for data, loading, error
2. [ ] Replace useEffect API calls with query hooks
3. [ ] Replace try/catch API calls with mutation hooks
4. [ ] Remove refresh parameters from navigation
5. [ ] Update loading/error UI to use hook states
6. [ ] Remove manual refetch logic
7. [ ] Test that data updates automatically

## Common Gotchas

1. **Don't forget to remove refresh params** - They're not needed anymore
2. **Use mutation callbacks** - onSuccess, onError for side effects
3. **Check loading vs fetching** - Use isLoading for initial load, isFetching for refetch
4. **Let cache work** - Don't force refetch unless necessary

## Need Help?

The TanStack Query setup handles:
- Automatic token management via Privy
- Smart caching (5 min for most data)
- Automatic retry on network errors
- Background refetching when app comes to foreground
- Type-safe query keys

Check `src/hooks/queries/useEventQueries.ts` for implementation details.