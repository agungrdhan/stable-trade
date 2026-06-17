import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useNewsEvents } from '@/hooks/useNewsEvents'
import { useSettings } from '@/hooks/useSettings'
import { firstFridayOfMonth, getJakartaNow, getTradeStatus } from '@/lib/status-engine'

export function DashboardTab() {
  const { settings } = useSettings()
  const { events } = useNewsEvents()
  const now = new Date()
  const jakartaNow = getJakartaNow(now)
  const status = getTradeStatus(now, settings, events)

  const currentYear = jakartaNow.getUTCFullYear()
  const currentMonth = jakartaNow.getUTCMonth()

  const thisMonthEvents = events.filter((event) => {
    const eventDate = new Date(`${event.datetimeWIB}:00Z`)
    return eventDate.getUTCFullYear() === currentYear && eventDate.getUTCMonth() === currentMonth
  })

  const nfpDate = firstFridayOfMonth(currentYear, currentMonth)
  const nfpLabel = `NFP — ${nfpDate.toISOString().slice(0, 10)} 20:30 WIB (auto)`

  return (
    <div className="space-y-4 py-4">
      <Card>
        <CardHeader>
          <CardTitle>{status.ok ? '🟢 OK TO TRADE' : "🔴 DON'T TRADE"}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {status.ok
              ? 'No active news window, and you are inside your trading hours.'
              : status.reason}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>This month's events</CardTitle>
        </CardHeader>
        <CardContent>
          {thisMonthEvents.length === 0 && (
            <p className="mb-2 rounded bg-yellow-100 p-2 text-sm text-yellow-900">
              Have you updated this month's FOMC/CPI dates?
            </p>
          )}
          <ul className="space-y-1 text-sm">
            <li>{nfpLabel}</li>
            {thisMonthEvents.map((event) => (
              <li key={event.id}>
                {event.name} — {event.datetimeWIB.replace('T', ' ')} WIB ({event.type})
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
