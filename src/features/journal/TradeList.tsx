import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useSignals } from '@/hooks/useSignals'
import { useTrades } from '@/hooks/useTrades'
import type { Trade } from '@/lib/schemas'

export function TradeList() {
  const { trades, setTrades } = useTrades()
  const { signals } = useSignals()

  function signalName(signalId: string) {
    return signals.find((s) => s.id === signalId)?.name ?? signalId
  }

  function updateTrade(id: string, patch: Partial<Trade>) {
    setTrades((prev) => prev.map((trade) => (trade.id === id ? { ...trade, ...patch } : trade)))
  }

  const sorted = [...trades].sort((a, b) => b.datetime.localeCompare(a.datetime))

  return (
    <ul className="space-y-3">
      {sorted.map((trade) => (
        <li key={trade.id} className="rounded border p-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-medium">
              {trade.direction} — {signalName(trade.signalId)}
            </span>
            <span className="text-muted-foreground">
              {trade.datetime.replace('T', ' ').slice(0, 16)} WIB
            </span>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-1 text-muted-foreground">
            <span>Entry: {trade.entry}</span>
            <span>Stop: {trade.stop}</span>
            <span>Target: {trade.target}</span>
            <span>Lot: {trade.lot}</span>
            <span>Checklist: {trade.checklistScore}</span>
          </div>
          {trade.notes && <p className="mt-1 italic">{trade.notes}</p>}
          <div className="mt-2 flex items-center gap-2">
            <Select
              value={trade.result ?? 'none'}
              onValueChange={(value) =>
                updateTrade(trade.id, {
                  result: value === 'none' ? null : (value as Trade['result']),
                })
              }
            >
              <SelectTrigger className="w-28">
                <SelectValue placeholder="Result" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Pending</SelectItem>
                <SelectItem value="Win">Win</SelectItem>
                <SelectItem value="Loss">Loss</SelectItem>
                <SelectItem value="BE">BE</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="number"
              step="any"
              placeholder="P/L $"
              className="w-28"
              value={trade.pnl ?? ''}
              onChange={(e) =>
                updateTrade(trade.id, { pnl: e.target.value === '' ? null : Number(e.target.value) })
              }
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
