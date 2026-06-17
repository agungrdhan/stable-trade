import { useStoredState } from '@/lib/storage'
import { tradesSchema, type Trade } from '@/lib/schemas'

const KEY = 'trades'
const DEFAULT_TRADES: Trade[] = []

export function useTrades() {
  const [trades, setTrades] = useStoredState(KEY, tradesSchema, DEFAULT_TRADES)
  return { trades, setTrades }
}
