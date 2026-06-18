import { useStoredState } from '@/lib/storage'
import { backtestSessionsSchema } from '@/lib/schemas'

const KEY = 'backtest-sessions'

export function useBacktestSessions() {
  const [sessions, setSessions] = useStoredState(KEY, backtestSessionsSchema, [])
  return { sessions, setSessions }
}
