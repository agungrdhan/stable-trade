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
      { text: 'Price is above EMA 21 & EMA 50 on H1 (bull) or below both (bear)', checked: false },
      { text: 'EMA 9 has crossed EMA 21 in the trade direction on M15/H1', checked: false },
      { text: 'H4/Daily EMA 200 confirms the higher-timeframe bias', checked: false },
    ],
  },
  {
    id: 'pullback-ma',
    name: 'Pullback to MA within a trend',
    imageBase64: null,
    checklistItems: [
      { text: 'EMA 9 > EMA 21 > EMA 50 stacked (bull) or inverse (bear) on H1', checked: false },
      { text: 'Price pulled back to EMA 21 (preferred) or EMA 50 at most — not chasing', checked: false },
      { text: 'Pullback stalling near EMA 21/50; avoid if price is extended past EMA 200', checked: false },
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
