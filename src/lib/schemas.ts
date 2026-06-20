import { z } from 'zod'

export const tradingHoursSchema = z.object({
  start: z.string(),
  end: z.string(),
  activeDays: z.object({
    mon: z.boolean(),
    tue: z.boolean(),
    wed: z.boolean(),
    thu: z.boolean(),
    fri: z.boolean(),
  }),
})

export const settingsSchema = z.object({
  capital: z.number().positive(),
  riskPercent: z.number().positive(),
  tradingHours: tradingHoursSchema,
  newsWindowMinutes: z.number().positive(),
  apiKey: z.string().default(''),
})
export type Settings = z.infer<typeof settingsSchema>

export const DEFAULT_SETTINGS: Settings = {
  capital: 500,
  riskPercent: 2,
  tradingHours: {
    start: '19:00',
    end: '23:00',
    activeDays: { mon: true, tue: true, wed: true, thu: true, fri: true },
  },
  newsWindowMinutes: 60,
  apiKey: '',
}

export const newsEventSchema = z.object({
  id: z.string(),
  name: z.string(),
  datetimeWIB: z.string(),
  type: z.enum(['FOMC', 'CPI', 'custom']),
})
export type NewsEvent = z.infer<typeof newsEventSchema>
export const newsEventsSchema = z.array(newsEventSchema)

export const checklistItemSchema = z.object({
  text: z.string(),
  checked: z.boolean(),
})
export type ChecklistItem = z.infer<typeof checklistItemSchema>

export const signalSchema = z.object({
  id: z.string(),
  name: z.string(),
  imageBase64: z.string().nullable(),
  checklistItems: z.array(checklistItemSchema),
})
export type Signal = z.infer<typeof signalSchema>
export const signalsSchema = z.array(signalSchema)

export const backtestEntrySchema = z.object({
  id: z.string(),
  direction: z.enum(['Long', 'Short']),
  entry: z.number(),
  stop: z.number(),
  target: z.number(),
  lot: z.number(),
  result: z.enum(['Win', 'Loss', 'BE']),
  pnl: z.number(),
  h4Structure: z.string().default(''),
  notes: z.string(),
  closePrice: z.number().nullable().default(null),
  imageBase64: z.string().nullable().default(null),
  candleAnalysis: z.string().default(''),
})
export type BacktestEntry = z.infer<typeof backtestEntrySchema>

export const backtestSessionSchema = z.object({
  id: z.string(),
  name: z.string(),
  pair: z.enum(['XAUUSD', 'BTCUSD']).default('XAUUSD'),
  timeframe: z.string().default('H1'),
  startingCapital: z.number(),
  leverage: z.number().default(100),
  createdAt: z.string(),
  trades: z.array(backtestEntrySchema),
})
export type BacktestSession = z.infer<typeof backtestSessionSchema>
export const backtestSessionsSchema = z.array(backtestSessionSchema)

export const tradeSchema = z.object({
  id: z.string(),
  datetime: z.string(),
  direction: z.enum(['Long', 'Short']),
  entry: z.number(),
  stop: z.number(),
  target: z.number(),
  lot: z.number(),
  signalId: z.string(),
  checklistScore: z.number().int().nonnegative(),
  result: z.enum(['Win', 'Loss', 'BE']).nullable(),
  pnl: z.number().nullable(),
  notes: z.string(),
})
export type Trade = z.infer<typeof tradeSchema>
export const tradesSchema = z.array(tradeSchema)
