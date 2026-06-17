import { useStoredState } from '@/lib/storage'
import { signalsSchema } from '@/lib/schemas'
import { SEED_SIGNALS } from '@/lib/seed-signals'

const KEY = 'signals'

export function useSignals() {
  const [signals, setSignals] = useStoredState(KEY, signalsSchema, SEED_SIGNALS)
  return { signals, setSignals }
}
