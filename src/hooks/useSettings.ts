import { useStoredState } from '@/lib/storage'
import { settingsSchema, DEFAULT_SETTINGS } from '@/lib/schemas'

const KEY = 'settings'

export function useSettings() {
  const [settings, setSettings] = useStoredState(KEY, settingsSchema, DEFAULT_SETTINGS)
  return { settings, setSettings }
}
