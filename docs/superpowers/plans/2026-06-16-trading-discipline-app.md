# Trading Discipline Companion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the MVP described in [PRD-trading-discipline-app.md](../../../PRD-trading-discipline-app.md) and [2026-06-16-trading-discipline-app-design.md](../specs/2026-06-16-trading-discipline-app-design.md): a single-user, localStorage-only web app with a trade/don't-trade status guard, a 5-signal pattern checklist, a position-size calculator, and a trade journal.

**Architecture:** Vite + React 18 + TypeScript SPA. Pure-function core (`lib/status-engine.ts`, `lib/calculator.ts`) covered by Vitest unit tests matching the PRD's acceptance criteria. Thin React hooks (`hooks/use*.ts`) wrap a generic zod-validated localStorage helper. UI built from shadcn/ui + Tailwind, organized as one feature folder per tab.

**Tech Stack:** Vite, React 18, TypeScript, Tailwind CSS v4, shadcn/ui (Radix), react-hook-form, zod, lucide-react, Vitest.

**Reference fixtures used throughout (verified via `date` command):**
- 2026-06-15 = Monday, 2026-06-16 = Tuesday, 2026-06-20 = Saturday, 2026-06-21 = Sunday
- 2026-07-03 = first Friday of July 2026 (July 1 = Wed, July 2 = Thu)

---

### Task 1: Scaffold Vite + React + TypeScript, install Tailwind v4

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`

- [ ] **Step 1: Scaffold the Vite React-TS template into the current directory**

```bash
npm create vite@latest . -- --template react-ts
npm install
```

Expected: `package.json`, `vite.config.ts`, `src/main.tsx`, `src/App.tsx` created; `npm install` finishes without errors.

- [ ] **Step 2: Install Tailwind v4 and its Vite plugin**

```bash
npm install tailwindcss @tailwindcss/vite
```

- [ ] **Step 3: Wire the Tailwind Vite plugin**

Edit `vite.config.ts`:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

- [ ] **Step 4: Replace `src/index.css` with the Tailwind import**

```css
@import "tailwindcss";
```

- [ ] **Step 5: Verify the dev server runs**

```bash
npm run dev -- --port 5173 &
sleep 2
curl -s http://localhost:5173 | grep -q "<div id=\"root\">" && echo OK
kill %1
```

Expected: prints `OK`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Scaffold Vite + React + TypeScript with Tailwind v4"
```

---

### Task 2: Configure the `@/*` path alias (required by shadcn/ui)

**Files:**
- Modify: `tsconfig.json`, `tsconfig.app.json`, `vite.config.ts`

- [ ] **Step 1: Install Node types for the path module**

```bash
npm install -D @types/node
```

- [ ] **Step 2: Add `baseUrl`/`paths` to `tsconfig.json`**

Add inside the top-level JSON object (alongside `"files"`/`"references"`):

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ],
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

- [ ] **Step 3: Add the same `paths` entry to `tsconfig.app.json`'s `compilerOptions`**

```json
"baseUrl": ".",
"paths": {
  "@/*": ["./src/*"]
}
```

- [ ] **Step 4: Add the alias to `vite.config.ts`**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

- [ ] **Step 5: Verify the build still type-checks**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Configure @/* path alias for src"
```

---

### Task 3: Initialize shadcn/ui and add required components

**Files:**
- Create: `components.json`, `src/lib/utils.ts`, `src/components/ui/*.tsx`

- [ ] **Step 1: Run shadcn init non-interactively**

```bash
npx shadcn@latest init -d -y
```

Expected: creates `components.json` and `src/lib/utils.ts` (the `cn()` helper). If the CLI prompts anyway, accept the defaults (style: new-york or default, base color: neutral, CSS variables: yes).

- [ ] **Step 2: Add every component this app will use**

```bash
npx shadcn@latest add button card badge switch tabs input label textarea select separator form dialog -y
```

Expected: `src/components/ui/` now contains `button.tsx`, `card.tsx`, `badge.tsx`, `switch.tsx`, `tabs.tsx`, `input.tsx`, `label.tsx`, `textarea.tsx`, `select.tsx`, `separator.tsx`, `form.tsx`, `dialog.tsx`.

- [ ] **Step 3: Verify the project still builds**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Initialize shadcn/ui and add base components"
```

---

### Task 4: Configure Vitest

**Files:**
- Modify: `vite.config.ts`, `package.json`
- Create: `src/test/setup.ts`

- [ ] **Step 1: Install Vitest and jsdom**

```bash
npm install -D vitest jsdom @vitest/ui
```

- [ ] **Step 2: Add a `test` block to `vite.config.ts`**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
})
```

- [ ] **Step 3: Create an empty setup file**

```ts
// src/test/setup.ts
export {}
```

- [ ] **Step 4: Add a `test` script to `package.json`**

```json
"scripts": {
  "test": "vitest run"
}
```

- [ ] **Step 5: Verify Vitest runs with zero tests**

```bash
npm run test
```

Expected: exits 0, reports "No test files found" or similar (no failures).

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Configure Vitest with jsdom environment"
```

---

### Task 5: Define zod schemas and types

**Files:**
- Create: `src/lib/schemas.ts`

- [ ] **Step 1: Install zod**

```bash
npm install zod
```

- [ ] **Step 2: Write the schemas**

```ts
// src/lib/schemas.ts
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
```

- [ ] **Step 3: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add zod schemas and types for settings, news events, signals, trades"
```

---

### Task 6: Generic localStorage-backed state helper (TDD)

**Files:**
- Create: `src/lib/storage.ts`, `src/lib/storage.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// src/lib/storage.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { z } from 'zod'
import { readStorage, writeStorage } from './storage'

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
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npx vitest run src/lib/storage.test.ts
```

Expected: FAIL — `storage.ts` does not exist yet (module not found).

- [ ] **Step 3: Implement `storage.ts`**

```ts
// src/lib/storage.ts
import { useCallback, useState } from 'react'
import type { z } from 'zod'

export function readStorage<T>(key: string, schema: z.ZodType<T>, defaultValue: T): T {
  const raw = localStorage.getItem(key)
  if (!raw) return defaultValue
  try {
    const parsed = schema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : defaultValue
  } catch {
    return defaultValue
  }
}

export function writeStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function useStoredState<T>(key: string, schema: z.ZodType<T>, defaultValue: T) {
  const [value, setValue] = useState<T>(() => readStorage(key, schema, defaultValue))

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next
        writeStorage(key, resolved)
        return resolved
      })
    },
    [key]
  )

  return [value, update] as const
}
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npx vitest run src/lib/storage.test.ts
```

Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add zod-validated localStorage helper and useStoredState hook"
```

---

### Task 7: Seed data for the 5 signals

**Files:**
- Create: `src/lib/seed-signals.ts`

- [ ] **Step 1: Write the seed data**

```ts
// src/lib/seed-signals.ts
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
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Add seed data for the 5 pattern signals"
```

---

### Task 8: Data hooks (settings, news events, signals, trades)

**Files:**
- Create: `src/hooks/useSettings.ts`, `src/hooks/useNewsEvents.ts`, `src/hooks/useSignals.ts`, `src/hooks/useTrades.ts`

- [ ] **Step 1: `useSettings`**

```ts
// src/hooks/useSettings.ts
import { useStoredState } from '@/lib/storage'
import { settingsSchema, DEFAULT_SETTINGS } from '@/lib/schemas'

const KEY = 'settings'

export function useSettings() {
  const [settings, setSettings] = useStoredState(KEY, settingsSchema, DEFAULT_SETTINGS)
  return { settings, setSettings }
}
```

- [ ] **Step 2: `useNewsEvents`**

```ts
// src/hooks/useNewsEvents.ts
import { useStoredState } from '@/lib/storage'
import { newsEventsSchema, type NewsEvent } from '@/lib/schemas'

const KEY = 'newsEvents'
const DEFAULT_EVENTS: NewsEvent[] = []

export function useNewsEvents() {
  const [events, setEvents] = useStoredState(KEY, newsEventsSchema, DEFAULT_EVENTS)
  return { events, setEvents }
}
```

- [ ] **Step 3: `useSignals`**

```ts
// src/hooks/useSignals.ts
import { useStoredState } from '@/lib/storage'
import { signalsSchema } from '@/lib/schemas'
import { SEED_SIGNALS } from '@/lib/seed-signals'

const KEY = 'signals'

export function useSignals() {
  const [signals, setSignals] = useStoredState(KEY, signalsSchema, SEED_SIGNALS)
  return { signals, setSignals }
}
```

- [ ] **Step 4: `useTrades`**

```ts
// src/hooks/useTrades.ts
import { useStoredState } from '@/lib/storage'
import { tradesSchema, type Trade } from '@/lib/schemas'

const KEY = 'trades'
const DEFAULT_TRADES: Trade[] = []

export function useTrades() {
  const [trades, setTrades] = useStoredState(KEY, tradesSchema, DEFAULT_TRADES)
  return { trades, setTrades }
}
```

- [ ] **Step 5: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Add data hooks for settings, news events, signals, trades"
```

---

### Task 9: Status engine — `getJakartaNow` (TDD)

**Files:**
- Create: `src/lib/status-engine.ts`, `src/lib/status-engine.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// src/lib/status-engine.test.ts
import { describe, it, expect } from 'vitest'
import { getJakartaNow } from './status-engine'

describe('getJakartaNow', () => {
  it('converts a UTC instant into WIB (UTC+7) wall-clock values', () => {
    // 2026-06-16T00:00:00Z is 2026-06-16T07:00:00 in WIB
    const result = getJakartaNow(new Date('2026-06-16T00:00:00Z'))
    expect(result.getUTCFullYear()).toBe(2026)
    expect(result.getUTCMonth()).toBe(5) // June, 0-indexed
    expect(result.getUTCDate()).toBe(16)
    expect(result.getUTCHours()).toBe(7)
    expect(result.getUTCMinutes()).toBe(0)
  })

  it('rolls over to the next WIB day when the UTC instant is late evening', () => {
    // 2026-06-15T19:00:00Z is 2026-06-16T02:00:00 in WIB
    const result = getJakartaNow(new Date('2026-06-15T19:00:00Z'))
    expect(result.getUTCDate()).toBe(16)
    expect(result.getUTCHours()).toBe(2)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npx vitest run src/lib/status-engine.test.ts
```

Expected: FAIL — `status-engine.ts` does not exist yet.

- [ ] **Step 3: Implement `getJakartaNow`**

```ts
// src/lib/status-engine.ts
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
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npx vitest run src/lib/status-engine.test.ts
```

Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add getJakartaNow: convert any instant to WIB wall-clock time"
```

---

### Task 10: Status engine — `isWithinTradingHours` (TDD)

**Files:**
- Modify: `src/lib/status-engine.ts`, `src/lib/status-engine.test.ts`

- [ ] **Step 1: Add the failing tests**

Append to `src/lib/status-engine.test.ts`:

```ts
import { isWithinTradingHours } from './status-engine'
import { DEFAULT_SETTINGS } from './schemas'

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
    const result = isWithinTradingHours(DEFAULT_SETTINGS, saturday20h)
    expect(result.ok).toBe(false)
  })

  it('is not OK on an active-day weekday that the user has toggled off', () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      tradingHours: {
        ...DEFAULT_SETTINGS.tradingHours,
        activeDays: { ...DEFAULT_SETTINGS.tradingHours.activeDays, mon: false },
      },
    }
    const result = isWithinTradingHours(settings, monday20h)
    expect(result.ok).toBe(false)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npx vitest run src/lib/status-engine.test.ts
```

Expected: FAIL — `isWithinTradingHours` is not exported yet.

- [ ] **Step 3: Implement `isWithinTradingHours`**

Append to `src/lib/status-engine.ts`:

```ts
import type { Settings } from './schemas'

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
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npx vitest run src/lib/status-engine.test.ts
```

Expected: PASS (6 tests total).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add isWithinTradingHours: weekday + time-window guard"
```

---

### Task 11: Status engine — NFP danger window (TDD)

**Files:**
- Modify: `src/lib/status-engine.ts`, `src/lib/status-engine.test.ts`

- [ ] **Step 1: Add the failing tests**

Append to `src/lib/status-engine.test.ts`:

```ts
import { getNfpReason } from './status-engine'

describe('getNfpReason', () => {
  // 2026-07-03 is the first Friday of July 2026; danger window is 20:30 WIB +/- 60min
  it('returns a reason inside the NFP window', () => {
    const insideWindow = new Date(Date.UTC(2026, 6, 3, 21, 0, 0)) // 21:00 WIB, 30min after center
    expect(getNfpReason(insideWindow, 60)).toContain('NFP')
  })

  it('returns null just outside the NFP window', () => {
    const outsideWindow = new Date(Date.UTC(2026, 6, 3, 22, 0, 0)) // 22:00 WIB, 90min after center
    expect(getNfpReason(outsideWindow, 60)).toBeNull()
  })

  it('returns null on a Friday that is not the first Friday of the month', () => {
    const secondFriday = new Date(Date.UTC(2026, 6, 10, 20, 30, 0))
    expect(getNfpReason(secondFriday, 60)).toBeNull()
  })

  it('respects a custom window size', () => {
    const center = new Date(Date.UTC(2026, 6, 3, 20, 30, 0))
    expect(getNfpReason(center, 5)).toContain('NFP')
    const justOutsideTinyWindow = new Date(Date.UTC(2026, 6, 3, 20, 36, 0))
    expect(getNfpReason(justOutsideTinyWindow, 5)).toBeNull()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npx vitest run src/lib/status-engine.test.ts
```

Expected: FAIL — `getNfpReason` is not exported yet.

- [ ] **Step 3: Implement `getNfpReason`**

Append to `src/lib/status-engine.ts`:

```ts
function firstFridayOfMonth(year: number, monthIndex: number): Date {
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
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npx vitest run src/lib/status-engine.test.ts
```

Expected: PASS (10 tests total).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add getNfpReason: first-Friday-of-month NFP danger window"
```

---

### Task 12: Status engine — manual news event window (TDD)

**Files:**
- Modify: `src/lib/status-engine.ts`, `src/lib/status-engine.test.ts`

- [ ] **Step 1: Add the failing tests**

Append to `src/lib/status-engine.test.ts`:

```ts
import { getManualEventReason } from './status-engine'
import type { NewsEvent } from './schemas'

describe('getManualEventReason', () => {
  const fomc: NewsEvent = {
    id: '1',
    name: 'FOMC',
    datetimeWIB: '2026-07-15T02:00',
    type: 'FOMC',
  }

  it('returns a reason naming the event inside its window', () => {
    const insideWindow = new Date(Date.UTC(2026, 6, 15, 2, 30, 0))
    expect(getManualEventReason([fomc], insideWindow, 60)).toContain('FOMC')
  })

  it('returns null outside the window', () => {
    const outsideWindow = new Date(Date.UTC(2026, 6, 15, 5, 0, 0))
    expect(getManualEventReason([fomc], outsideWindow, 60)).toBeNull()
  })

  it('returns null when there are no events', () => {
    const now = new Date(Date.UTC(2026, 6, 15, 2, 0, 0))
    expect(getManualEventReason([], now, 60)).toBeNull()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npx vitest run src/lib/status-engine.test.ts
```

Expected: FAIL — `getManualEventReason` is not exported yet.

- [ ] **Step 3: Implement `getManualEventReason`**

Append to `src/lib/status-engine.ts`:

```ts
import type { NewsEvent } from './schemas'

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
```

Note: `datetimeWIB` is stored as a wall-clock string (e.g. `"2026-07-15T02:00"`) representing WIB time. Appending `:00Z` parses it as a UTC instant with the same numeric components as `getJakartaNow()` produces, so the two are directly comparable.

- [ ] **Step 4: Run the test to verify it passes**

```bash
npx vitest run src/lib/status-engine.test.ts
```

Expected: PASS (13 tests total).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add getManualEventReason: manual FOMC/CPI window guard"
```

---

### Task 13: Status engine — `getTradeStatus` merge function (TDD)

**Files:**
- Modify: `src/lib/status-engine.ts`, `src/lib/status-engine.test.ts`

- [ ] **Step 1: Add the failing tests**

Append to `src/lib/status-engine.test.ts`:

```ts
import { getTradeStatus } from './status-engine'

describe('getTradeStatus', () => {
  // 2026-06-15T20:00 WIB = Monday, inside default trading hours, no news events
  const insideHoursInstant = new Date('2026-06-15T13:00:00Z') // 20:00 WIB

  it('is ok when inside trading hours and no news event is active', () => {
    expect(getTradeStatus(insideHoursInstant, DEFAULT_SETTINGS, [])).toEqual({ ok: true })
  })

  it('is not ok and names the news event when a manual event is active, even inside trading hours', () => {
    const event: NewsEvent = { id: '1', name: 'FOMC', datetimeWIB: '2026-06-15T20:00', type: 'FOMC' }
    const result = getTradeStatus(insideHoursInstant, DEFAULT_SETTINGS, [event])
    expect(result.ok).toBe(false)
    expect(result.reason).toContain('FOMC')
  })

  it('is not ok with the trading-hours reason when outside hours and no news event applies', () => {
    const outsideHoursInstant = new Date('2026-06-15T07:00:00Z') // 14:00 WIB
    const result = getTradeStatus(outsideHoursInstant, DEFAULT_SETTINGS, [])
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('Outside your trading hours')
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npx vitest run src/lib/status-engine.test.ts
```

Expected: FAIL — `getTradeStatus` is not exported yet.

- [ ] **Step 3: Implement `getTradeStatus`**

Append to `src/lib/status-engine.ts`:

```ts
export interface TradeStatus {
  ok: boolean
  reason?: string
}

export function getTradeStatus(
  now: Date,
  settings: Settings,
  events: NewsEvent[]
): TradeStatus {
  const jakartaNow = getJakartaNow(now)

  const nfpReason = getNfpReason(jakartaNow, settings.newsWindowMinutes)
  if (nfpReason) return { ok: false, reason: nfpReason }

  const manualReason = getManualEventReason(events, jakartaNow, settings.newsWindowMinutes)
  if (manualReason) return { ok: false, reason: manualReason }

  return isWithinTradingHours(settings, jakartaNow)
}
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npx vitest run src/lib/status-engine.test.ts
```

Expected: PASS (16 tests total).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add getTradeStatus: merge news guard and trading-hours guard"
```

---

### Task 14: Calculator — `calculateLotSize` (TDD)

**Files:**
- Create: `src/lib/calculator.ts`, `src/lib/calculator.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// src/lib/calculator.test.ts
import { describe, it, expect } from 'vitest'
import { calculateLotSize } from './calculator'

describe('calculateLotSize', () => {
  it('matches the PRD acceptance example: $500 capital, 2% risk, 100 pip stop', () => {
    const result = calculateLotSize(500, 2, 100)
    expect(result.riskDollars).toBe(10)
    expect(result.lot).toBe(0.01)
    expect(result.estimatedLoss).toBe(10)
  })

  it('rounds the lot size down to the nearest micro lot (0.01) so risk is never exceeded', () => {
    // riskDollars = 500*0.03 = 15; rawLot = 15/(100*10) = 0.015 -> floors to 0.01
    const result = calculateLotSize(500, 3, 100)
    expect(result.lot).toBe(0.01)
    expect(result.estimatedLoss).toBeLessThanOrEqual(result.riskDollars)
  })

  it('scales lot size with a larger account', () => {
    // riskDollars = 5000*0.02 = 100; rawLot = 100/(50*10) = 0.2
    const result = calculateLotSize(5000, 2, 50)
    expect(result.lot).toBe(0.2)
    expect(result.estimatedLoss).toBe(100)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npx vitest run src/lib/calculator.test.ts
```

Expected: FAIL — `calculator.ts` does not exist yet.

- [ ] **Step 3: Implement `calculateLotSize`**

```ts
// src/lib/calculator.ts
const PIP_VALUE_PER_LOT = 10 // USD per pip for 1.00 lot of XAUUSD (0.01 lot = $0.10/pip)
const LOT_STEP = 0.01

export function calculateLotSize(capital: number, riskPercent: number, stopPips: number) {
  const riskDollars = capital * (riskPercent / 100)
  const rawLot = riskDollars / (stopPips * PIP_VALUE_PER_LOT)
  // Round down, never up, so the recommended lot never exceeds the user's stated risk.
  const lot = Math.round((Math.floor(rawLot / LOT_STEP) * LOT_STEP) * 100) / 100
  const estimatedLoss = lot * stopPips * PIP_VALUE_PER_LOT
  return { riskDollars, lot, estimatedLoss }
}
```

This assumes `stopPips > 0` and `riskPercent > 0`; the calculator form's zod schema (Task 21) enforces that before calling this function, so no defensive check is needed here.

- [ ] **Step 4: Run the test to verify it passes**

```bash
npx vitest run src/lib/calculator.test.ts
```

Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add calculateLotSize: position-size calculator"
```

---

### Task 15: Calculator — `projectMonthly` (TDD)

**Files:**
- Modify: `src/lib/calculator.ts`, `src/lib/calculator.test.ts`

- [ ] **Step 1: Add the failing tests**

Append to `src/lib/calculator.test.ts`:

```ts
import { projectMonthly } from './calculator'

describe('projectMonthly', () => {
  it('computes expected/best/worst case from capital, risk, trade count, win rate, and R:R', () => {
    // riskDollars = 500*0.02 = 10; 20 trades/month, 50% win rate, 1:2 R:R
    // expectedRPerTrade = 0.5*2 - 0.5*1 = 0.5 -> expected = 20*0.5*10 = 100
    const result = projectMonthly(500, 2, 20, 0.5, 2)
    expect(result.expected).toBe(100)
    expect(result.bestCase).toBe(400) // 20 * 2 * 10
    expect(result.worstCase).toBe(-200) // -20 * 10
  })

  it('produces a negative expected value for a losing edge', () => {
    // expectedRPerTrade = 0.3*2 - 0.7*1 = -0.1 -> expected = 10*-0.1*10 = -10
    const result = projectMonthly(500, 2, 10, 0.3, 2)
    expect(result.expected).toBe(-10)
  })

  it('always shows the worst case as a full losing streak, never rosier than reality', () => {
    const result = projectMonthly(1000, 1, 15, 0.9, 3)
    expect(result.worstCase).toBe(-150) // -15 * (1000*0.01)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npx vitest run src/lib/calculator.test.ts
```

Expected: FAIL — `projectMonthly` is not exported yet.

- [ ] **Step 3: Implement `projectMonthly`**

Append to `src/lib/calculator.ts`:

```ts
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
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npx vitest run src/lib/calculator.test.ts
```

Expected: PASS (6 tests total).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add projectMonthly: monthly outcome range with a bad-scenario floor"
```

---

### Task 16: App shell — tab navigation + disclaimer

**Files:**
- Modify: `src/App.tsx`
- Create: `src/features/dashboard/DashboardTab.tsx`, `src/features/checklist/ChecklistTab.tsx`, `src/features/calculator/CalculatorTab.tsx`, `src/features/journal/JournalTab.tsx`, `src/features/settings/SettingsTab.tsx`

- [ ] **Step 1: Create a minimal stub component for each tab**

```tsx
// src/features/dashboard/DashboardTab.tsx
export function DashboardTab() {
  return <div>Dashboard</div>
}
```

```tsx
// src/features/checklist/ChecklistTab.tsx
export function ChecklistTab() {
  return <div>Checklist</div>
}
```

```tsx
// src/features/calculator/CalculatorTab.tsx
export function CalculatorTab() {
  return <div>Calculator</div>
}
```

```tsx
// src/features/journal/JournalTab.tsx
export function JournalTab() {
  return <div>Journal</div>
}
```

```tsx
// src/features/settings/SettingsTab.tsx
export function SettingsTab() {
  return <div>Settings</div>
}
```

- [ ] **Step 2: Assemble `App.tsx` with tabs and the required disclaimer**

```tsx
// src/App.tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DashboardTab } from '@/features/dashboard/DashboardTab'
import { ChecklistTab } from '@/features/checklist/ChecklistTab'
import { CalculatorTab } from '@/features/calculator/CalculatorTab'
import { JournalTab } from '@/features/journal/JournalTab'
import { SettingsTab } from '@/features/settings/SettingsTab'

const DISCLAIMER =
  'This application is a discipline & record-keeping aid, not financial advice and not a signal provider. All trading decisions are yours. Trading XAUUSD with leverage is high-risk; most retail traders lose money. Use only funds you can afford to lose entirely.'

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto max-w-3xl p-4">
        <Tabs defaultValue="dashboard">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="checklist">Checklist</TabsTrigger>
            <TabsTrigger value="calculator">Calculator</TabsTrigger>
            <TabsTrigger value="journal">Journal</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="dashboard">
            <DashboardTab />
          </TabsContent>
          <TabsContent value="checklist">
            <ChecklistTab />
          </TabsContent>
          <TabsContent value="calculator">
            <CalculatorTab />
          </TabsContent>
          <TabsContent value="journal">
            <JournalTab />
          </TabsContent>
          <TabsContent value="settings">
            <SettingsTab />
          </TabsContent>
        </Tabs>
        <p className="mt-8 text-xs text-muted-foreground">{DISCLAIMER}</p>
      </main>
    </div>
  )
}

export default App
```

- [ ] **Step 3: Verify it compiles and the dev server serves the tabs**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add tab navigation shell and required disclaimer"
```

---

### Task 17: StatusBar component (live clock + status badge)

**Files:**
- Create: `src/components/StatusBar.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Implement `StatusBar`**

```tsx
// src/components/StatusBar.tsx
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
```

- [ ] **Step 2: Mount it above the tabs in `App.tsx`**

Add the import and render it as the first child of the root `div`:

```tsx
import { StatusBar } from '@/components/StatusBar'
```

```tsx
<div className="min-h-screen bg-background text-foreground">
  <StatusBar />
  <main className="mx-auto max-w-3xl p-4">
```

- [ ] **Step 3: Verify manually**

```bash
npm run dev -- --port 5173 &
sleep 2
curl -s http://localhost:5173 | grep -q "root" && echo OK
kill %1
```

Then open the app in a browser and confirm the status bar shows a live WIB clock and a green/red badge that matches the current time against the default 19:00-23:00 trading window.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add StatusBar: live WIB clock and trade/no-trade badge"
```

---

### Task 18: Dashboard tab

**Files:**
- Modify: `src/features/dashboard/DashboardTab.tsx`

- [ ] **Step 1: Implement the full Dashboard tab**

```tsx
// src/features/dashboard/DashboardTab.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useNewsEvents } from '@/hooks/useNewsEvents'
import { useSettings } from '@/hooks/useSettings'
import { getJakartaNow, getTradeStatus } from '@/lib/status-engine'

function firstFridayOfMonth(year: number, monthIndex: number): Date {
  const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1))
  const offsetToFriday = (5 - firstOfMonth.getUTCDay() + 7) % 7
  return new Date(Date.UTC(year, monthIndex, 1 + offsetToFriday))
}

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
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 3: Verify manually**

Open the app, go to the Dashboard tab, and confirm: the status card matches the StatusBar; the yellow reminder banner appears when no FOMC/CPI events exist for the current month; NFP's computed date/time is shown automatically with no input required.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Implement Dashboard tab: status detail, this month's events, reminder banner"
```

---

### Task 19: Checklist tab — `SignalCard` component

**Files:**
- Create: `src/features/checklist/SignalCard.tsx`

- [ ] **Step 1: Implement `SignalCard`**

```tsx
// src/features/checklist/SignalCard.tsx
import type { ChangeEvent } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import type { Signal } from '@/lib/schemas'

interface SignalCardProps {
  signal: Signal
  onToggleItem: (signalId: string, itemIndex: number) => void
  onImageUpload: (signalId: string, base64: string) => void
}

export function SignalCard({ signal, onToggleItem, onImageUpload }: SignalCardProps) {
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImageUpload(signal.id, reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{signal.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {signal.imageBase64 ? (
          <img
            src={signal.imageBase64}
            alt={signal.name}
            className="max-h-48 rounded border object-contain"
          />
        ) : (
          <p className="text-sm text-muted-foreground">No reference image yet.</p>
        )}
        <input type="file" accept="image/*" onChange={handleFileChange} className="text-sm" />
        <ul className="space-y-2">
          {signal.checklistItems.map((item, index) => (
            <li key={index} className="flex items-center gap-2">
              <Switch checked={item.checked} onCheckedChange={() => onToggleItem(signal.id, index)} />
              <span className="text-sm">{item.text}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors (the component isn't wired up yet, but it must type-check standalone).

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Add SignalCard: image upload + checklist toggles for one signal"
```

---

### Task 20: Checklist tab — universal pre-entry checklist + assembly

**Files:**
- Modify: `src/features/checklist/ChecklistTab.tsx`

- [ ] **Step 1: Implement the full Checklist tab**

The universal pre-entry checklist has no storage slot in the PRD's data model (§6) — it's a live sanity gate you check off right before logging a trade, not a persisted record. It is intentionally implemented as in-memory state that resets on reload.

```tsx
// src/features/checklist/ChecklistTab.tsx
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { useSignals } from '@/hooks/useSignals'
import { SignalCard } from './SignalCard'

const PRE_ENTRY_ITEMS = [
  'Aligned with the higher-timeframe trend',
  'At least 2 confirmations',
  'Stop defined',
  'Risk ≤ 2%',
  'R:R ≥ 1:2',
  'Not a news window',
  'Emotions stable',
  'Logged in the journal',
]

export function ChecklistTab() {
  const { signals, setSignals } = useSignals()
  const [preEntryChecked, setPreEntryChecked] = useState<boolean[]>(() =>
    PRE_ENTRY_ITEMS.map(() => false)
  )

  function handleToggleItem(signalId: string, itemIndex: number) {
    setSignals((prev) =>
      prev.map((signal) =>
        signal.id !== signalId
          ? signal
          : {
              ...signal,
              checklistItems: signal.checklistItems.map((item, index) =>
                index === itemIndex ? { ...item, checked: !item.checked } : item
              ),
            }
      )
    )
  }

  function handleImageUpload(signalId: string, base64: string) {
    setSignals((prev) =>
      prev.map((signal) => (signal.id === signalId ? { ...signal, imageBase64: base64 } : signal))
    )
  }

  function togglePreEntry(index: number) {
    setPreEntryChecked((prev) => prev.map((checked, i) => (i === index ? !checked : checked)))
  }

  return (
    <div className="space-y-4 py-4">
      {signals.map((signal) => (
        <SignalCard
          key={signal.id}
          signal={signal}
          onToggleItem={handleToggleItem}
          onImageUpload={handleImageUpload}
        />
      ))}

      <Card>
        <CardHeader>
          <CardTitle>Universal pre-entry checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {PRE_ENTRY_ITEMS.map((text, index) => (
              <li key={text} className="flex items-center gap-2">
                <Switch checked={preEntryChecked[index]} onCheckedChange={() => togglePreEntry(index)} />
                <span className="text-sm">{text}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 3: Verify manually**

Open the Checklist tab. Upload an image for "Support & Resistance", reload the page, and confirm the image persists. Toggle a checklist switch and confirm it stays toggled after reload (signal checklist state is persisted; the pre-entry checklist is expected to reset).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Implement Checklist tab: 5 signal cards + universal pre-entry checklist"
```

---

### Task 21: Calculator tab — lot size calculator UI

**Files:**
- Modify: `src/features/calculator/CalculatorTab.tsx`

- [ ] **Step 1: Install form dependencies**

```bash
npm install react-hook-form @hookform/resolvers
```

- [ ] **Step 2: Implement the lot-size section**

```tsx
// src/features/calculator/CalculatorTab.tsx
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { calculateLotSize } from '@/lib/calculator'
import { useSettings } from '@/hooks/useSettings'

const lotFormSchema = z.object({
  capital: z.coerce.number().positive(),
  riskPercent: z.coerce.number().positive().max(100),
  stopPips: z.coerce.number().positive(),
})
type LotFormValues = z.infer<typeof lotFormSchema>

export function CalculatorTab() {
  const { settings } = useSettings()
  const [lotResult, setLotResult] = useState<ReturnType<typeof calculateLotSize> | null>(null)

  const lotForm = useForm<LotFormValues>({
    resolver: zodResolver(lotFormSchema),
    defaultValues: {
      capital: settings.capital,
      riskPercent: settings.riskPercent,
      stopPips: 100,
    },
  })

  const watchedRiskPercent = lotForm.watch('riskPercent')

  function onSubmitLot(values: LotFormValues) {
    setLotResult(calculateLotSize(values.capital, values.riskPercent, values.stopPips))
  }

  return (
    <div className="space-y-4 py-4">
      <Card>
        <CardHeader>
          <CardTitle>Position size calculator</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...lotForm}>
            <form onSubmit={lotForm.handleSubmit(onSubmitLot)} className="space-y-4">
              <FormField
                control={lotForm.control}
                name="capital"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capital ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={lotForm.control}
                name="riskPercent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Risk per trade (%)</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" {...field} />
                    </FormControl>
                    {watchedRiskPercent > 3 && (
                      <p className="text-sm text-destructive">
                        Warning: risking more than 3% per trade is high.
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={lotForm.control}
                name="stopPips"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stop distance (pips)</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">Calculate</Button>
            </form>
          </Form>

          {lotResult && (
            <div className="mt-4 space-y-1 rounded border p-3 text-sm">
              <p>Risk in dollars: ${lotResult.riskDollars.toFixed(2)}</p>
              <p>Recommended lot: {lotResult.lot.toFixed(2)}</p>
              <p>Estimated loss if stop is hit: ${lotResult.estimatedLoss.toFixed(2)}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 3: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 4: Verify manually**

Open the Calculator tab, enter capital $500, risk 2%, stop 100 pips, submit, and confirm it shows lot 0.01 and estimated loss $10 (matching the PRD acceptance example). Enter risk 4% and confirm the warning appears.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Implement Calculator tab: position-size calculator UI"
```

---

### Task 22: Calculator tab — monthly projection UI

**Files:**
- Modify: `src/features/calculator/CalculatorTab.tsx`

- [ ] **Step 1: Add the projection form and result section**

Add these imports to the top of `src/features/calculator/CalculatorTab.tsx`:

```tsx
import { projectMonthly } from '@/lib/calculator'
```

Add this schema/type below `LotFormValues`:

```tsx
const projectionFormSchema = z.object({
  tradesPerMonth: z.coerce.number().positive(),
  winRatePercent: z.coerce.number().min(0).max(100),
  rrRatio: z.coerce.number().positive(),
})
type ProjectionFormValues = z.infer<typeof projectionFormSchema>
```

Inside the `CalculatorTab` component, add a second form and result state alongside the existing `lotForm`/`lotResult`:

```tsx
const [projectionResult, setProjectionResult] = useState<ReturnType<typeof projectMonthly> | null>(
  null
)

const projectionForm = useForm<ProjectionFormValues>({
  resolver: zodResolver(projectionFormSchema),
  defaultValues: { tradesPerMonth: 20, winRatePercent: 50, rrRatio: 2 },
})

function onSubmitProjection(values: ProjectionFormValues) {
  setProjectionResult(
    projectMonthly(
      settings.capital,
      settings.riskPercent,
      values.tradesPerMonth,
      values.winRatePercent / 100,
      values.rrRatio
    )
  )
}
```

Add a second `<Card>` after the existing one, before the closing `</div>` of the component's returned JSX:

```tsx
<Card>
  <CardHeader>
    <CardTitle>Monthly projection</CardTitle>
  </CardHeader>
  <CardContent>
    <p className="mb-4 text-sm text-muted-foreground">
      This is a mathematical projection from your assumptions, NOT a prediction. Most retail
      traders lose money.
    </p>
    <Form {...projectionForm}>
      <form onSubmit={projectionForm.handleSubmit(onSubmitProjection)} className="space-y-4">
        <FormField
          control={projectionForm.control}
          name="tradesPerMonth"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Trades per month</FormLabel>
              <FormControl>
                <Input type="number" step="any" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={projectionForm.control}
          name="winRatePercent"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Assumed win rate (%)</FormLabel>
              <FormControl>
                <Input type="number" step="any" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={projectionForm.control}
          name="rrRatio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Assumed R:R (e.g. 2 for 1:2)</FormLabel>
              <FormControl>
                <Input type="number" step="any" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Project</Button>
      </form>
    </Form>

    {projectionResult && (
      <div className="mt-4 space-y-1 rounded border p-3 text-sm">
        <p>Expected: ${projectionResult.expected.toFixed(2)}</p>
        <p>Best case (all wins): ${projectionResult.bestCase.toFixed(2)}</p>
        <p className="text-destructive">
          Bad scenario (losing streak): ${projectionResult.worstCase.toFixed(2)}
        </p>
      </div>
    )}
  </CardContent>
</Card>
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 3: Verify manually**

Open the Calculator tab, scroll to "Monthly projection", submit the default values (20 trades, 50% win rate, 1:2 R:R), and confirm it shows an expected value, a best case, and a bad scenario, with the disclaimer text visible above the form.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add monthly projection UI with disclaimer and bad-scenario output"
```

---

### Task 23: Settings tab — trading hours form

**Files:**
- Create: `src/features/settings/TradingHoursForm.tsx`

- [ ] **Step 1: Implement `TradingHoursForm`**

```tsx
// src/features/settings/TradingHoursForm.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useSettings } from '@/hooks/useSettings'

const DAY_LABELS: { key: 'mon' | 'tue' | 'wed' | 'thu' | 'fri'; label: string }[] = [
  { key: 'mon', label: 'Mon' },
  { key: 'tue', label: 'Tue' },
  { key: 'wed', label: 'Wed' },
  { key: 'thu', label: 'Thu' },
  { key: 'fri', label: 'Fri' },
]

export function TradingHoursForm() {
  const { settings, setSettings } = useSettings()

  function updateField(field: 'start' | 'end', value: string) {
    setSettings((prev) => ({
      ...prev,
      tradingHours: { ...prev.tradingHours, [field]: value },
    }))
  }

  function toggleDay(day: 'mon' | 'tue' | 'wed' | 'thu' | 'fri') {
    setSettings((prev) => ({
      ...prev,
      tradingHours: {
        ...prev.tradingHours,
        activeDays: { ...prev.tradingHours.activeDays, [day]: !prev.tradingHours.activeDays[day] },
      },
    }))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trading hours</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <div>
            <Label htmlFor="start-time">Start (WIB)</Label>
            <Input
              id="start-time"
              type="time"
              value={settings.tradingHours.start}
              onChange={(e) => updateField('start', e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="end-time">End (WIB)</Label>
            <Input
              id="end-time"
              type="time"
              value={settings.tradingHours.end}
              onChange={(e) => updateField('end', e.target.value)}
            />
          </div>
        </div>
        <div className="flex gap-3">
          {DAY_LABELS.map(({ key, label }) => (
            <div key={key} className="flex flex-col items-center gap-1">
              <span className="text-xs">{label}</span>
              <Switch
                checked={settings.tradingHours.activeDays[key]}
                onCheckedChange={() => toggleDay(key)}
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors (not wired up yet, but must type-check standalone).

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Add TradingHoursForm: start/end time + Mon-Fri active-day toggles"
```

---

### Task 24: Settings tab — news events CRUD

**Files:**
- Create: `src/features/settings/NewsEventsForm.tsx`

- [ ] **Step 1: Implement `NewsEventsForm`**

```tsx
// src/features/settings/NewsEventsForm.tsx
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useNewsEvents } from '@/hooks/useNewsEvents'
import { useSettings } from '@/hooks/useSettings'
import type { NewsEvent } from '@/lib/schemas'

export function NewsEventsForm() {
  const { events, setEvents } = useNewsEvents()
  const { settings, setSettings } = useSettings()
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [type, setType] = useState<NewsEvent['type']>('FOMC')

  function addEvent() {
    if (!name || !date || !time) return
    const newEvent: NewsEvent = {
      id: crypto.randomUUID(),
      name,
      datetimeWIB: `${date}T${time}`,
      type,
    }
    setEvents((prev) => [...prev, newEvent])
    setName('')
    setDate('')
    setTime('')
  }

  function removeEvent(id: string) {
    setEvents((prev) => prev.filter((event) => event.id !== id))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>FOMC / CPI events</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-1 text-sm">
          {events.map((event) => (
            <li key={event.id} className="flex items-center justify-between">
              <span>
                {event.name} — {event.datetimeWIB.replace('T', ' ')} WIB ({event.type})
              </span>
              <Button variant="ghost" size="sm" onClick={() => removeEvent(event.id)}>
                Remove
              </Button>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="event-name">Name</Label>
            <Input id="event-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="event-type">Type</Label>
            <Select value={type} onValueChange={(value) => setType(value as NewsEvent['type'])}>
              <SelectTrigger id="event-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="FOMC">FOMC</SelectItem>
                <SelectItem value="CPI">CPI</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="event-date">Date</Label>
            <Input id="event-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="event-time">Time (WIB)</Label>
            <Input id="event-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>
        <Button onClick={addEvent}>Add event</Button>

        <div>
          <Label htmlFor="news-window-minutes">News danger window (± minutes)</Label>
          <Input
            id="news-window-minutes"
            type="number"
            min="1"
            value={settings.newsWindowMinutes}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, newsWindowMinutes: Number(e.target.value) }))
            }
            className="w-24"
          />
          <p className="text-xs text-muted-foreground">
            Applies to both the automatic NFP window and every manual event above.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
```

This single setting drives both `getNfpReason` and `getManualEventReason` (Tasks 11–13) — there is no separate per-event window field in the data model, so one shared value is correct, not a placeholder.

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 3: Verify manually**

Open Settings, change the news window to 15 minutes, add a CPI event 20 minutes from now, and confirm the StatusBar does NOT turn red (outside the narrower window) — then change it back to 60 and confirm it does.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add NewsEventsForm: add/list/remove manual events + shared news window setting"
```

---

### Task 25: Settings tab — capital/risk form + assembly

**Files:**
- Create: `src/features/settings/CapitalRiskForm.tsx`
- Modify: `src/features/settings/SettingsTab.tsx`

- [ ] **Step 1: Implement `CapitalRiskForm`**

```tsx
// src/features/settings/CapitalRiskForm.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useSettings } from '@/hooks/useSettings'

export function CapitalRiskForm() {
  const { settings, setSettings } = useSettings()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Capital & risk defaults</CardTitle>
      </CardHeader>
      <CardContent className="flex gap-4">
        <div>
          <Label htmlFor="capital">Capital ($)</Label>
          <Input
            id="capital"
            type="number"
            value={settings.capital}
            onChange={(e) => setSettings((prev) => ({ ...prev, capital: Number(e.target.value) }))}
          />
        </div>
        <div>
          <Label htmlFor="risk-percent">Risk per trade (%)</Label>
          <Input
            id="risk-percent"
            type="number"
            value={settings.riskPercent}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, riskPercent: Number(e.target.value) }))
            }
          />
          {settings.riskPercent > 3 && (
            <p className="text-sm text-destructive">Warning: risking more than 3% per trade is high.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Assemble `SettingsTab`**

```tsx
// src/features/settings/SettingsTab.tsx
import { CapitalRiskForm } from './CapitalRiskForm'
import { NewsEventsForm } from './NewsEventsForm'
import { TradingHoursForm } from './TradingHoursForm'

export function SettingsTab() {
  return (
    <div className="space-y-4 py-4">
      <CapitalRiskForm />
      <TradingHoursForm />
      <NewsEventsForm />
    </div>
  )
}
```

- [ ] **Step 3: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 4: Verify manually**

Open the Settings tab. Change the trading hours window, go to Dashboard/StatusBar and confirm the status now reflects the new window. Add a CPI event for today's date inside the news window and confirm the status bar turns red and names it.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Implement Settings tab: capital/risk, trading hours, news events"
```

---

### Task 26: Journal tab — trade entry form

**Files:**
- Create: `src/features/journal/TradeForm.tsx`

- [ ] **Step 1: Implement `TradeForm`**

```tsx
// src/features/journal/TradeForm.tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useSignals } from '@/hooks/useSignals'
import { useTrades } from '@/hooks/useTrades'
import { getJakartaNow } from '@/lib/status-engine'
import type { Trade } from '@/lib/schemas'

const tradeFormSchema = z.object({
  direction: z.enum(['Long', 'Short']),
  entry: z.coerce.number(),
  stop: z.coerce.number(),
  target: z.coerce.number(),
  lot: z.coerce.number().positive(),
  signalId: z.string().min(1),
  checklistScore: z.coerce.number().int().nonnegative(),
  notes: z.string(),
})
type TradeFormValues = z.infer<typeof tradeFormSchema>

export function TradeForm() {
  const { signals } = useSignals()
  const { setTrades } = useTrades()

  const form = useForm<TradeFormValues>({
    resolver: zodResolver(tradeFormSchema),
    defaultValues: {
      direction: 'Long',
      entry: 0,
      stop: 0,
      target: 0,
      lot: 0.01,
      signalId: signals[0]?.id ?? '',
      checklistScore: 0,
      notes: '',
    },
  })

  function onSubmit(values: TradeFormValues) {
    const trade: Trade = {
      id: crypto.randomUUID(),
      datetime: getJakartaNow().toISOString(),
      ...values,
      result: null,
      pnl: null,
    }
    setTrades((prev) => [trade, ...prev])
    form.reset()
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="direction"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Direction</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Long">Long</SelectItem>
                  <SelectItem value="Short">Short</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="entry"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Entry price</FormLabel>
              <FormControl>
                <Input type="number" step="any" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="stop"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Stop</FormLabel>
              <FormControl>
                <Input type="number" step="any" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="target"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Target</FormLabel>
              <FormControl>
                <Input type="number" step="any" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="lot"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lot size</FormLabel>
              <FormControl>
                <Input type="number" step="any" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="signalId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Signal/pattern used</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {signals.map((signal) => (
                    <SelectItem key={signal.id} value={signal.id}>
                      {signal.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="checklistScore"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Checklist points met at entry</FormLabel>
              <FormControl>
                <Input type="number" step="1" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Log entry</Button>
      </form>
    </Form>
  )
}
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Add TradeForm: log a new journal entry with auto WIB timestamp"
```

---

### Task 27: Journal tab — trade list + summary stats

**Files:**
- Create: `src/features/journal/TradeList.tsx`, `src/features/journal/SummaryStats.tsx`

- [ ] **Step 1: Implement `TradeList`**

```tsx
// src/features/journal/TradeList.tsx
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useSignals } from '@/hooks/useSignals'
import { useTrades } from '@/hooks/useTrades'
import type { Trade } from '@/lib/schemas'

export function TradeList() {
  const { trades, setTrades } = useTrades()
  const { signals } = useSignals()

  function signalName(signalId: string) {
    return signals.find((s) => s.id === signalId)?.name ?? signalId
  }

  function updateTrade(id: string, patch: Partial<Trade>) {
    setTrades((prev) => prev.map((trade) => (trade.id === id ? { ...trade, ...patch } : trade)))
  }

  const sorted = [...trades].sort((a, b) => b.datetime.localeCompare(a.datetime))

  return (
    <ul className="space-y-3">
      {sorted.map((trade) => (
        <li key={trade.id} className="rounded border p-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-medium">
              {trade.direction} — {signalName(trade.signalId)}
            </span>
            <span className="text-muted-foreground">
              {trade.datetime.replace('T', ' ').slice(0, 16)} WIB
            </span>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-1 text-muted-foreground">
            <span>Entry: {trade.entry}</span>
            <span>Stop: {trade.stop}</span>
            <span>Target: {trade.target}</span>
            <span>Lot: {trade.lot}</span>
            <span>Checklist: {trade.checklistScore}</span>
          </div>
          {trade.notes && <p className="mt-1 italic">{trade.notes}</p>}
          <div className="mt-2 flex items-center gap-2">
            <Select
              value={trade.result ?? 'none'}
              onValueChange={(value) =>
                updateTrade(trade.id, {
                  result: value === 'none' ? null : (value as Trade['result']),
                })
              }
            >
              <SelectTrigger className="w-28">
                <SelectValue placeholder="Result" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Pending</SelectItem>
                <SelectItem value="Win">Win</SelectItem>
                <SelectItem value="Loss">Loss</SelectItem>
                <SelectItem value="BE">BE</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="number"
              step="any"
              placeholder="P/L $"
              className="w-28"
              value={trade.pnl ?? ''}
              onChange={(e) =>
                updateTrade(trade.id, { pnl: e.target.value === '' ? null : Number(e.target.value) })
              }
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
```

Result and P/L are filled in after the trade closes, per the PRD — there's no separate "edit" modal; the list itself is the editing surface for those two fields.

- [ ] **Step 2: Implement `SummaryStats`**

```tsx
// src/features/journal/SummaryStats.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useTrades } from '@/hooks/useTrades'

export function SummaryStats() {
  const { trades } = useTrades()

  const closedTrades = trades.filter((t) => t.result !== null)
  const wins = closedTrades.filter((t) => t.result === 'Win').length
  const winRate = closedTrades.length > 0 ? (wins / closedTrades.length) * 100 : 0
  const totalPnl = trades.reduce((sum, t) => sum + (t.pnl ?? 0), 0)

  const rrValues = trades
    .map((t) => {
      const risk = Math.abs(t.entry - t.stop)
      const reward = Math.abs(t.target - t.entry)
      return risk > 0 ? reward / risk : null
    })
    .filter((rr): rr is number => rr !== null)
  const averageRR =
    rrValues.length > 0 ? rrValues.reduce((sum, rr) => sum + rr, 0) / rrValues.length : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>Summary</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2 text-sm">
        <span>Total trades: {trades.length}</span>
        <span>Win rate: {winRate.toFixed(1)}%</span>
        <span>Total P/L: ${totalPnl.toFixed(2)}</span>
        <span>Average R:R: 1:{averageRR.toFixed(2)}</span>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 3: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add TradeList and SummaryStats: newest-first list with inline result/P-L editing"
```

---

### Task 28: Journal tab — export to JSON/CSV + assembly

**Files:**
- Create: `src/features/journal/export.ts`
- Modify: `src/features/journal/JournalTab.tsx`

- [ ] **Step 1: Implement export helpers**

```ts
// src/features/journal/export.ts
import type { Trade } from '@/lib/schemas'

export function tradesToJson(trades: Trade[]): string {
  return JSON.stringify(trades, null, 2)
}

const CSV_COLUMNS: (keyof Trade)[] = [
  'id',
  'datetime',
  'direction',
  'entry',
  'stop',
  'target',
  'lot',
  'signalId',
  'checklistScore',
  'result',
  'pnl',
  'notes',
]

export function tradesToCsv(trades: Trade[]): string {
  const header = CSV_COLUMNS.join(',')
  const rows = trades.map((trade) =>
    CSV_COLUMNS.map((col) => {
      const value = trade[col]
      const stringValue = value === null || value === undefined ? '' : String(value)
      return `"${stringValue.replace(/"/g, '""')}"`
    }).join(',')
  )
  return [header, ...rows].join('\n')
}

export function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
```

- [ ] **Step 2: Assemble `JournalTab`**

```tsx
// src/features/journal/JournalTab.tsx
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useTrades } from '@/hooks/useTrades'
import { downloadFile, tradesToCsv, tradesToJson } from './export'
import { SummaryStats } from './SummaryStats'
import { TradeForm } from './TradeForm'
import { TradeList } from './TradeList'

export function JournalTab() {
  const { trades } = useTrades()

  return (
    <div className="space-y-4 py-4">
      <SummaryStats />

      <Card>
        <CardHeader>
          <CardTitle>New entry</CardTitle>
        </CardHeader>
        <CardContent>
          <TradeForm />
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => downloadFile('trades.json', tradesToJson(trades), 'application/json')}
        >
          Export JSON
        </Button>
        <Button
          variant="outline"
          onClick={() => downloadFile('trades.csv', tradesToCsv(trades), 'text/csv')}
        >
          Export CSV
        </Button>
      </div>

      <TradeList />
    </div>
  )
}
```

- [ ] **Step 3: Verify it compiles**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 4: Verify manually**

Open the Journal tab, log a new entry, confirm it appears at the top of the list, reload the page and confirm it's still there. Click "Export JSON" and "Export CSV" and confirm both downloads contain the entry.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Implement Journal tab: entry form, list, summary, JSON/CSV export"
```

---

### Task 29: Final verification, build, and push

**Files:** none (verification only)

- [ ] **Step 1: Run the full test suite**

```bash
npm run test
```

Expected: all tests pass (storage: 4, status-engine: 16, calculator: 6 — 26 total).

- [ ] **Step 2: Type-check the whole app**

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Expected: no errors.

- [ ] **Step 3: Production build**

```bash
npm run build
```

Expected: build succeeds and creates `dist/`.

- [ ] **Step 4: Manual walkthrough against the PRD's acceptance criteria**

Run `npm run dev` and confirm, against [PRD-trading-discipline-app.md](../../../PRD-trading-discipline-app.md):
- §4.1: opening the app outside 19:00–23:00 WIB shows 🔴 with "Outside your trading hours"; inside the window shows 🟢.
- §4.2: adding a manual FOMC event whose window is currently active shows 🔴 naming that event; the current month's first Friday (NFP) is listed on the Dashboard with no input required.
- §4.3: uploading an image for a signal and toggling its checklist survive a page reload.
- §4.4: capital $500 / risk 2% / stop 100 pips produces lot 0.01 and estimated loss $10; the projection shows expected/best/bad-scenario numbers with the required disclaimer.
- §4.5: a journal entry appears in the list immediately, survives a reload, and both export buttons produce a downloadable file.
- §10: the disclaimer text is visible in the app (footer, added in Task 16).

Fix anything that doesn't match, committing each fix separately.

- [ ] **Step 5: Push to GitHub**

```bash
git push -u origin main
```

Expected: pushes successfully to `https://github.com/agungrdhan/stable-trade`.

---
