import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { useSettings } from '@/hooks/useSettings'
import { useNewsEvents } from '@/hooks/useNewsEvents'
import { getTradeStatus, getJakartaNow } from '@/lib/status-engine'

function formatWibTime(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, '0')
  const mm = String(date.getUTCMinutes()).padStart(2, '0')
  return `${hh}:${mm} WIB`
}

export function StatusBar() {
  const { settings } = useSettings()
  const { events } = useNewsEvents()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const status = getTradeStatus(now, settings, events)
  const jakartaNow = getJakartaNow(now)

  return (
    <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-4 py-3">
      <span className="font-mono text-sm">{formatWibTime(jakartaNow)}</span>
      <Badge
        variant={status.ok ? 'default' : 'destructive'}
        className={status.ok ? 'bg-green-600 text-white hover:bg-green-600' : undefined}
      >
        {status.ok ? '🟢 OK TO TRADE' : `🔴 DON'T TRADE — ${status.reason}`}
      </Badge>
    </div>
  )
}
