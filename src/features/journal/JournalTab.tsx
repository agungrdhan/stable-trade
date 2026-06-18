import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useTrades } from '@/hooks/useTrades'
import { downloadFile, tradesToCsv, tradesToJson } from './export'
import { SummaryStats } from './SummaryStats'
import { TradeForm } from './TradeForm'
import { TradeList } from './TradeList'
import { BacktestPanel } from './BacktestPanel'

export function JournalTab() {
  const { trades } = useTrades()

  return (
    <div className="py-4">
      <Tabs defaultValue="live">
        <TabsList className="w-full">
          <TabsTrigger value="live" className="flex-1">Live journal</TabsTrigger>
          <TabsTrigger value="backtest" className="flex-1">Backtest</TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="mt-4 space-y-4">
          <SummaryStats />
          <Card>
            <CardHeader><CardTitle>New entry</CardTitle></CardHeader>
            <CardContent><TradeForm /></CardContent>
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
        </TabsContent>

        <TabsContent value="backtest" className="mt-4">
          <BacktestPanel />
        </TabsContent>
      </Tabs>
    </div>
  )
}
