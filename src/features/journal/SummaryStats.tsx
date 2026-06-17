import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useTrades } from '@/hooks/useTrades'

export function SummaryStats() {
  const { trades } = useTrades()

  const closedTrades = trades.filter((t) => t.result !== null)
  const wins = closedTrades.filter((t) => t.result === 'Win').length
  const winRate = closedTrades.length > 0 ? (wins / closedTrades.length) * 100 : 0
  const totalPnl = trades.reduce((sum, t) => sum + (t.pnl ?? 0), 0)

  const rrValues = trades
    .map((t) => {
      const risk = Math.abs(t.entry - t.stop)
      const reward = Math.abs(t.target - t.entry)
      return risk > 0 ? reward / risk : null
    })
    .filter((rr): rr is number => rr !== null)
  const averageRR =
    rrValues.length > 0 ? rrValues.reduce((sum, rr) => sum + rr, 0) / rrValues.length : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>Summary</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2 text-sm">
        <span>Total trades: {trades.length}</span>
        <span>Win rate: {winRate.toFixed(1)}%</span>
        <span>Total P/L: ${totalPnl.toFixed(2)}</span>
        <span>Average R:R: 1:{averageRR.toFixed(2)}</span>
      </CardContent>
    </Card>
  )
}
