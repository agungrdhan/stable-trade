import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { z } from 'zod'
import { readStorage, writeStorage, useStoredState } from './storage'

const schema = z.object({ count: z.number() })

describe('readStorage/writeStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns the default value when nothing is stored', () => {
    expect(readStorage('missing-key', schema, { count: 0 })).toEqual({ count: 0 })
  })

  it('returns the parsed value when valid data is stored', () => {
    writeStorage('count-key', { count: 5 })
    expect(readStorage('count-key', schema, { count: 0 })).toEqual({ count: 5 })
  })

  it('falls back to the default when stored data fails schema validation', () => {
    localStorage.setItem('bad-key', JSON.stringify({ count: 'not-a-number' }))
    expect(readStorage('bad-key', schema, { count: 0 })).toEqual({ count: 0 })
  })

  it('falls back to the default when stored data is not valid JSON', () => {
    localStorage.setItem('broken-key', '{not json')
    expect(readStorage('broken-key', schema, { count: 0 })).toEqual({ count: 0 })
  })
})

describe('useStoredState', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('propagates an update from one hook instance to a sibling instance on the same key', () => {
    // Regression test: two components (e.g. TradeForm and TradeList) both call
    // useTrades() for the same localStorage key. A write from one MUST be seen
    // by the other without a page reload, or the UI silently goes stale.
    const sharedKey = 'shared-count'
    const a = renderHook(() => useStoredState(sharedKey, schema, { count: 0 }))
    const b = renderHook(() => useStoredState(sharedKey, schema, { count: 0 }))

    expect(a.result.current[0]).toEqual({ count: 0 })
    expect(b.result.current[0]).toEqual({ count: 0 })

    act(() => {
      a.result.current[1]({ count: 7 })
    })

    expect(a.result.current[0]).toEqual({ count: 7 })
    expect(b.result.current[0]).toEqual({ count: 7 })
    expect(readStorage(sharedKey, schema, { count: 0 })).toEqual({ count: 7 })
  })
})
