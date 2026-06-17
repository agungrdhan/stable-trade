import { describe, it, expect } from 'vitest'
import { calculateLotSize, projectMonthly } from './calculator'

describe('calculateLotSize', () => {
  it('matches the PRD acceptance example: $500 capital, 2% risk, 100 pip stop', () => {
    const result = calculateLotSize(500, 2, 100)
    expect(result.riskDollars).toBe(10)
    expect(result.lot).toBe(0.01)
    expect(result.estimatedLoss).toBe(10)
  })

  it('rounds the lot size down to the nearest micro lot so risk is never exceeded', () => {
    const result = calculateLotSize(500, 3, 100)
    expect(result.lot).toBe(0.01)
    expect(result.estimatedLoss).toBeLessThanOrEqual(result.riskDollars)
  })

  it('scales lot size with a larger account', () => {
    const result = calculateLotSize(5000, 2, 50)
    expect(result.lot).toBe(0.2)
    expect(result.estimatedLoss).toBe(100)
  })
})

describe('projectMonthly', () => {
  it('computes expected/best/worst case from capital, risk, trade count, win rate, R:R', () => {
    const result = projectMonthly(500, 2, 20, 0.5, 2)
    expect(result.expected).toBe(100)
    expect(result.bestCase).toBe(400)
    expect(result.worstCase).toBe(-200)
  })

  it('produces a negative expected value for a losing edge', () => {
    const result = projectMonthly(500, 2, 10, 0.3, 2)
    expect(result.expected).toBeCloseTo(-10)
  })
})
