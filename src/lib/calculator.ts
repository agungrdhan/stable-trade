const PIP_VALUE_PER_LOT = 10 // USD per pip for 1.00 lot of XAUUSD (0.01 lot = $0.10/pip)
const LOT_STEP = 0.01

export function calculateLotSize(capital: number, riskPercent: number, stopPips: number) {
  const riskDollars = capital * (riskPercent / 100)
  const rawLot = riskDollars / (stopPips * PIP_VALUE_PER_LOT)
  // Round down, never up, so the recommended lot never exceeds the user's stated risk.
  const lot = Math.round(Math.floor(rawLot / LOT_STEP) * LOT_STEP * 100) / 100
  const estimatedLoss = lot * stopPips * PIP_VALUE_PER_LOT
  return { riskDollars, lot, estimatedLoss }
}

export function projectMonthly(
  capital: number,
  riskPercent: number,
  tradesPerMonth: number,
  winRate: number, // 0..1
  rrRatio: number
) {
  const riskDollars = capital * (riskPercent / 100)
  const expectedRPerTrade = winRate * rrRatio - (1 - winRate) * 1
  const expected = tradesPerMonth * expectedRPerTrade * riskDollars
  const bestCase = tradesPerMonth * rrRatio * riskDollars
  const worstCase = -tradesPerMonth * riskDollars
  return { expected, bestCase, worstCase }
}
