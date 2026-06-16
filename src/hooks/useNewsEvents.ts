import { useStoredState } from '@/lib/storage'
import { newsEventsSchema, type NewsEvent } from '@/lib/schemas'

const KEY = 'newsEvents'
const DEFAULT_EVENTS: NewsEvent[] = []

export function useNewsEvents() {
  const [events, setEvents] = useStoredState(KEY, newsEventsSchema, DEFAULT_EVENTS)
  return { events, setEvents }
}
