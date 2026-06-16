import { describe, it, expect } from 'vitest'
import {
  getJakartaNow,
  isWithinTradingHours,
  getNfpReason,
  getManualEventReason,
  getTradeStatus,
} from './status-engine'
import { DEFAULT_SETTINGS } from './schemas'
import type { NewsEvent } from './schemas'

describe('getJakartaNow', () => {
  it('converts a UTC instant into WIB (UTC+7) wall-clock values', () => {
    const result = getJakartaNow(new Date('2026-06-16T00:00:00Z'))
    expect(result.getUTCFullYear()).toBe(2026)
    expect(result.getUTCMonth()).toBe(5)
    expect(result.getUTCDate()).toBe(16)
    expect(result.getUTCHours()).toBe(7)
  })

  it('rolls over to the next WIB day when the UTC instant is late evening', () => {
    const result = getJakartaNow(new Date('2026-06-15T19:00:00Z'))
    expect(result.getUTCDate()).toBe(16)
    expect(result.getUTCHours()).toBe(2)
  })
})

describe('isWithinTradingHours', () => {
  // 2026-06-15 = Monday (active day), default window is 19:00-23:00 WIB
  const monday20h = new Date(Date.UTC(2026, 5, 15, 20, 0, 0))
  const monday14h = new Date(Date.UTC(2026, 5, 15, 14, 0, 0))
  // 2026-06-20 = Saturday
  const saturday20h = new Date(Date.UTC(2026, 5, 20, 20, 0, 0))

  it('is OK inside the configured trading hours on an active day', () => {
    expect(isWithinTradingHours(DEFAULT_SETTINGS, monday20h)).toEqual({ ok: true })
  })

  it('is not OK outside the configured trading hours', () => {
    const result = isWithinTradingHours(DEFAULT_SETTINGS, monday14h)
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('Outside your trading hours')
  })

  it('is not OK on a weekend regardless of the time', () => {
    expect(isWithinTradingHours(DEFAULT_SETTINGS, saturday20h).ok).toBe(false)
  })

  it('is not OK on an active-day weekday the user toggled off', () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      tradingHours: {
        ...DEFAULT_SETTINGS.tradingHours,
        activeDays: { ...DEFAULT_SETTINGS.tradingHours.activeDays, mon: false },
      },
    }
    expect(isWithinTradingHours(settings, monday20h).ok).toBe(false)
  })
})

describe('getNfpReason', () => {
  // 2026-07-03 is the first Friday of July 2026
  it('returns a reason inside the NFP window', () => {
    const insideWindow = new Date(Date.UTC(2026, 6, 3, 21, 0, 0))
    expect(getNfpReason(insideWindow, 60)).toContain('NFP')
  })

  it('returns null outside the NFP window', () => {
    const outsideWindow = new Date(Date.UTC(2026, 6, 3, 22, 0, 0))
    expect(getNfpReason(outsideWindow, 60)).toBeNull()
  })

  it('returns null on a Friday that is not the first Friday of the month', () => {
    const secondFriday = new Date(Date.UTC(2026, 6, 10, 20, 30, 0))
    expect(getNfpReason(secondFriday, 60)).toBeNull()
  })
})

describe('getManualEventReason', () => {
  const fomc: NewsEvent = { id: '1', name: 'FOMC', datetimeWIB: '2026-07-15T02:00', type: 'FOMC' }

  it('returns a reason naming the event inside its window', () => {
    const insideWindow = new Date(Date.UTC(2026, 6, 15, 2, 30, 0))
    expect(getManualEventReason([fomc], insideWindow, 60)).toContain('FOMC')
  })

  it('returns null outside the window', () => {
    const outsideWindow = new Date(Date.UTC(2026, 6, 15, 5, 0, 0))
    expect(getManualEventReason([fomc], outsideWindow, 60)).toBeNull()
  })
})

describe('getTradeStatus', () => {
  const insideHoursInstant = new Date('2026-06-15T13:00:00Z') // 20:00 WIB, Monday

  it('is ok when inside trading hours and no news event is active', () => {
    expect(getTradeStatus(insideHoursInstant, DEFAULT_SETTINGS, [])).toEqual({ ok: true })
  })

  it('is not ok and names the event when a manual event is active', () => {
    const event: NewsEvent = { id: '1', name: 'FOMC', datetimeWIB: '2026-06-15T20:00', type: 'FOMC' }
    const result = getTradeStatus(insideHoursInstant, DEFAULT_SETTINGS, [event])
    expect(result.ok).toBe(false)
    expect(result.reason).toContain('FOMC')
  })

  it('is not ok with the trading-hours reason when outside hours, matching the PRD example (14:00 WIB)', () => {
    const outsideHoursInstant = new Date('2026-06-15T07:00:00Z') // 14:00 WIB
    const result = getTradeStatus(outsideHoursInstant, DEFAULT_SETTINGS, [])
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('Outside your trading hours')
  })
})
