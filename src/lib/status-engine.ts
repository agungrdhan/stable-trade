import type { NewsEvent, Settings } from './schemas'

export function getJakartaNow(date: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value)

  return new Date(
    Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'))
  )
}

const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const

export function isWithinTradingHours(
  settings: Settings,
  jakartaNow: Date
): { ok: boolean; reason?: string } {
  const dayKey = WEEKDAY_KEYS[jakartaNow.getUTCDay()]

  if (dayKey === 'sat' || dayKey === 'sun') {
    return { ok: false, reason: 'Outside your trading hours' }
  }

  if (!settings.tradingHours.activeDays[dayKey]) {
    return { ok: false, reason: 'Outside your trading hours' }
  }

  const minutesNow = jakartaNow.getUTCHours() * 60 + jakartaNow.getUTCMinutes()
  const [startH, startM] = settings.tradingHours.start.split(':').map(Number)
  const [endH, endM] = settings.tradingHours.end.split(':').map(Number)
  const minutesStart = startH * 60 + startM
  const minutesEnd = endH * 60 + endM

  if (minutesNow >= minutesStart && minutesNow < minutesEnd) {
    return { ok: true }
  }
  return { ok: false, reason: 'Outside your trading hours' }
}

export function firstFridayOfMonth(year: number, monthIndex: number): Date {
  const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1))
  const offsetToFriday = (5 - firstOfMonth.getUTCDay() + 7) % 7
  return new Date(Date.UTC(year, monthIndex, 1 + offsetToFriday))
}

export function getNfpReason(jakartaNow: Date, windowMinutes: number): string | null {
  const friday = firstFridayOfMonth(jakartaNow.getUTCFullYear(), jakartaNow.getUTCMonth())
  const center = new Date(
    Date.UTC(friday.getUTCFullYear(), friday.getUTCMonth(), friday.getUTCDate(), 20, 30, 0)
  )
  const diffMs = Math.abs(jakartaNow.getTime() - center.getTime())
  if (diffMs <= windowMinutes * 60 * 1000) {
    return '⚠️ NFP — no new entries'
  }
  return null
}

export function getManualEventReason(
  events: NewsEvent[],
  jakartaNow: Date,
  windowMinutes: number
): string | null {
  const windowMs = windowMinutes * 60 * 1000
  for (const event of events) {
    const eventTime = new Date(`${event.datetimeWIB}:00Z`).getTime()
    if (Math.abs(jakartaNow.getTime() - eventTime) <= windowMs) {
      return `⚠️ ${event.name} — no new entries`
    }
  }
  return null
}

export interface TradeStatus {
  ok: boolean
  reason?: string
}

export function getTradeStatus(now: Date, settings: Settings, events: NewsEvent[]): TradeStatus {
  const jakartaNow = getJakartaNow(now)

  const nfpReason = getNfpReason(jakartaNow, settings.newsWindowMinutes)
  if (nfpReason) return { ok: false, reason: nfpReason }

  const manualReason = getManualEventReason(events, jakartaNow, settings.newsWindowMinutes)
  if (manualReason) return { ok: false, reason: manualReason }

  return isWithinTradingHours(settings, jakartaNow)
}
