import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useTrades } from '@/hooks/useTrades'
import { downloadFile, tradesToCsv, tradesToJson } from './export'
import { SummaryStats } from './SummaryStats'
import { TradeForm } from './TradeForm'
import { TradeList } from './TradeList'

export function JournalTab() {
  const { trades } = useTrades()

  return (
    <div className="space-y-4 py-4">
      <SummaryStats />

      <Card>
        <CardHeader>
          <CardTitle>New entry</CardTitle>
        </CardHeader>
        <CardContent>
          <TradeForm />
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => downloadFile('trades.json', tradesToJson(trades), 'application/json')}
        >
          Export JSON
        </Button>
        <Button
          variant="outline"
          onClick={() => downloadFile('trades.csv', tradesToCsv(trades), 'text/csv')}
        >
          Export CSV
        </Button>
      </div>

      <TradeList />
    </div>
  )
}
