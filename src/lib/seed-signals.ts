import type { Signal } from './schemas'

export const SEED_SIGNALS: Signal[] = [
  {
    id: 'support-resistance',
    name: 'Support & Resistance (bounce/break)',
    imageBase64: null,
    checklistItems: [
      { text: 'Price reacted to this level at least twice before', checked: false },
      { text: 'Clean bounce, or a break with follow-through', checked: false },
      { text: 'Level aligns with a round number or prior swing point', checked: false },
    ],
  },
  {
    id: 'trend-ema',
    name: 'Trend Following with EMA',
    imageBase64: null,
    checklistItems: [
      { text: 'Price is on the correct side of the key EMA', checked: false },
      { text: 'EMA slope matches the trade direction', checked: false },
      { text: 'Not trading against the higher-timeframe trend', checked: false },
    ],
  },
  {
    id: 'pullback-ma',
    name: 'Pullback to MA within a trend',
    imageBase64: null,
    checklistItems: [
      { text: 'An established trend is already in place', checked: false },
      { text: 'Price pulled back to the moving average, not chasing', checked: false },
      { text: 'Pullback is stalling, no aggressive move against the trend', checked: false },
    ],
  },
  {
    id: 'candlestick-reversal',
    name: 'Candlestick Reversal at a key level',
    imageBase64: null,
    checklistItems: [
      { text: 'Reversal candle (engulfing or pin bar) at a key level', checked: false },
      { text: 'Candle closes in the direction of the trade', checked: false },
      { text: 'Momentum supports the reversal', checked: false },
    ],
  },
  {
    id: 'breakout-consolidation',
    name: 'Breakout from consolidation + volume',
    imageBase64: null,
    checklistItems: [
      { text: 'Clear consolidation range before the breakout', checked: false },
      { text: 'Breakout candle shows above-average volume/momentum', checked: false },
      { text: 'No major news event imminent that could fake the breakout', checked: false },
    ],
  },
]
