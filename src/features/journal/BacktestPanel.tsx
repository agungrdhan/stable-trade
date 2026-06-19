import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { PlusCircle, Trash2, Pencil, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useBacktestSessions } from '@/hooks/useBacktestSessions'
import type { BacktestEntry, BacktestSession } from '@/lib/schemas'

// ─── Pair & timeframe config ───────────────────────────────────────────────────
const PAIR_CONFIG = {
  XAUUSD: { contractSize: 100, lotStep: 0.01,  lotDefault: 0.01,  priceStep: 0.01, pricePlaceholder: '3290.00' },
  BTCUSD: { contractSize: 1,   lotStep: 0.001, lotDefault: 0.001, priceStep: 1,    pricePlaceholder: '104500' },
} as const
type Pair = keyof typeof PAIR_CONFIG

const PAIR_OPTIONS: Pair[] = ['XAUUSD', 'BTCUSD']
const TIMEFRAME_OPTIONS = ['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1']
const LEVERAGE_OPTIONS = [
  { value: 1,   label: '1:1 — No leverage' },
  { value: 10,  label: '1:10' },
  { value: 20,  label: '1:20 — EU retail cap' },
  { value: 50,  label: '1:50' },
  { value: 100, label: '1:100 — Max recommended' },
]

// ─── P&L + margin ──────────────────────────────────────────────────────────────
// XAUUSD: 1 lot = 100 oz  → pnl = distance × lot × 100
// BTCUSD: 1 lot = 1 BTC   → pnl = distance × lot × 1
function calcPnl(
  entry: number, stop: number, target: number,
  lot: number, result: 'Win' | 'Loss' | 'BE', pair: Pair,
): number {
  if (result === 'BE') return 0
  const { contractSize } = PAIR_CONFIG[pair]
  const dist = result === 'Win' ? Math.abs(target - entry) : Math.abs(stop - entry)
  return Math.round((result === 'Win' ? 1 : -1) * dist * lot * contractSize * 100) / 100
}

function calcMargin(entry: number, lot: number, leverage: number, pair: Pair): number {
  return (entry * lot * PAIR_CONFIG[pair].contractSize) / leverage
}

// ─── Stats ─────────────────────────────────────────────────────────────────────
function computeStats(trades: BacktestEntry[], startingCapital: number, leverage: number, pair: Pair) {
  const wins = trades.filter((t) => t.result === 'Win').length
  const losses = trades.filter((t) => t.result === 'Loss').length
  const winRate = trades.length > 0 ? (wins / trades.length) * 100 : 0

  let equity = startingCapital
  let ath = startingCapital
  let maxDrawdown = 0
  for (const t of trades) {
    equity += t.pnl
    if (equity > ath) ath = equity
    const dd = ath - equity
    if (dd > maxDrawdown) maxDrawdown = dd
  }

  const totalPnl = trades.reduce((s, t) => s + t.pnl, 0)
  const grossProfit = trades.filter((t) => t.pnl > 0).reduce((s, t) => s + t.pnl, 0)
  const grossLoss = Math.abs(trades.filter((t) => t.pnl < 0).reduce((s, t) => s + t.pnl, 0))
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : trades.length > 0 ? Infinity : 0
  const bestTrade = trades.length > 0 ? Math.max(...trades.map((t) => t.pnl)) : 0
  const worstTrade = trades.length > 0 ? Math.min(...trades.map((t) => t.pnl)) : 0

  const margins = trades.map((t) => calcMargin(t.entry, t.lot, leverage, pair))
  const avgMargin = margins.length > 0 ? margins.reduce((s, m) => s + m, 0) / margins.length : 0
  const maxMargin = margins.length > 0 ? Math.max(...margins) : 0

  return {
    wins, losses, winRate, totalPnl, currentEquity: equity, ath, maxDrawdown,
    profitFactor, bestTrade, worstTrade, avgMargin, maxMargin,
    marginCallRisk: maxMargin > startingCapital,
  }
}

// ─── Schemas ───────────────────────────────────────────────────────────────────
const sessionSchema = z.object({
  name: z.string().min(1, 'Name required'),
  pair: z.enum(['XAUUSD', 'BTCUSD']),
  timeframe: z.string().min(1),
  startingCapital: z.coerce.number().positive(),
  leverage: z.coerce.number().positive(),
})
type SessionFormValues = z.infer<typeof sessionSchema>

// Handles locale-specific number entry: strips commas used as thousands separators
// e.g. "70,996" → 70996; "0,001" → 0.001 (detects by number of digits after comma)
function parseLocaleNum(v: unknown): number {
  if (typeof v === 'number') return v
  const s = String(v).trim()
  const commaIdx = s.indexOf(',')
  if (commaIdx !== -1) {
    const afterComma = s.slice(commaIdx + 1)
    // Comma followed by exactly 3 digits = thousands separator → strip it
    if (/^\d{3}$/.test(afterComma)) return parseFloat(s.replace(',', ''))
    // Otherwise treat comma as decimal separator
    return parseFloat(s.replace(',', '.'))
  }
  return parseFloat(s)
}
const coerceNum = z.preprocess(parseLocaleNum, z.number().positive())

const entrySchema = z.object({
  direction: z.enum(['Long', 'Short']),
  entry: coerceNum,
  stop: coerceNum,
  target: coerceNum,
  lot: coerceNum,
  result: z.enum(['Win', 'Loss', 'BE']),
  h4Structure: z.string(),
  notes: z.string(),
})
type EntryFormValues = z.infer<typeof entrySchema>

// ─── Shared session form fields (defined outside to avoid remounting) ──────────
function SessionFormFields({ control }: { control: Control<SessionFormValues> }) {
  return (
    <div className="flex flex-wrap gap-3">
      <FormField control={control} name="name" render={({ field }) => (
        <FormItem className="flex-1 min-w-[160px]">
          <FormLabel>Strategy name</FormLabel>
          <FormControl><Input placeholder="e.g. EMA Pullback" {...field} /></FormControl>
          <FormMessage />
        </FormItem>
      )} />
      <FormField control={control} name="pair" render={({ field }) => (
        <FormItem className="w-32">
          <FormLabel>Pair</FormLabel>
          <Select onValueChange={field.onChange} value={field.value}>
            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
            <SelectContent>
              {PAIR_OPTIONS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </FormItem>
      )} />
      <FormField control={control} name="timeframe" render={({ field }) => (
        <FormItem className="w-28">
          <FormLabel>Timeframe</FormLabel>
          <Select onValueChange={field.onChange} value={field.value}>
            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
            <SelectContent>
              {TIMEFRAME_OPTIONS.map((tf) => <SelectItem key={tf} value={tf}>{tf}</SelectItem>)}
            </SelectContent>
          </Select>
        </FormItem>
      )} />
      <FormField control={control} name="startingCapital" render={({ field }) => (
        <FormItem className="w-36">
          <FormLabel>Capital ($)</FormLabel>
          <FormControl><Input type="number" {...field} /></FormControl>
          <FormMessage />
        </FormItem>
      )} />
      <FormField control={control} name="leverage" render={({ field }) => (
        <FormItem className="w-48">
          <FormLabel>Leverage</FormLabel>
          <Select onValueChange={field.onChange} value={String(field.value)}>
            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
            <SelectContent>
              {LEVERAGE_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={String(o.value)}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormItem>
      )} />
    </div>
  )
}

// ─── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, positive }: { label: string; value: string; sub?: string; positive?: boolean }) {
  const color = positive === undefined ? '' : positive ? 'text-green-600' : 'text-red-500'
  return (
    <div className="rounded-lg border bg-card p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-0.5 text-lg font-semibold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────
const SESSION_DEFAULTS: SessionFormValues = { name: '', pair: 'XAUUSD', timeframe: 'H1', startingCapital: 500, leverage: 100 }

export function BacktestPanel() {
  const { sessions, setSessions } = useBacktestSessions()
  const [activeId, setActiveId] = useState<string | null>(() => sessions[0]?.id ?? null)
  const [showNewSession, setShowNewSession] = useState(false)
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null)
  const [editingTradeId, setEditingTradeId] = useState<string | null>(null)

  const activeSession = sessions.find((s) => s.id === activeId) ?? null
  const pair: Pair = (activeSession?.pair ?? 'XAUUSD') as Pair
  const pairConfig = PAIR_CONFIG[pair]

  // ── Forms ──
  const sessionForm = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema) as never,
    defaultValues: SESSION_DEFAULTS,
  })
  const editSessionForm = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema) as never,
    defaultValues: SESSION_DEFAULTS,
  })
  const entryForm = useForm<EntryFormValues>({
    resolver: zodResolver(entrySchema) as never,
    defaultValues: { direction: 'Long', entry: 0, stop: 0, target: 0, lot: pairConfig.lotDefault, result: 'Win', h4Structure: '', notes: '' },
  })

  // Reset entry form defaults when switching sessions (pair may differ)
  useEffect(() => {
    if (editingTradeId) return
    const cfg = PAIR_CONFIG[(sessions.find((s) => s.id === activeId)?.pair ?? 'XAUUSD') as Pair]
    entryForm.reset({ direction: 'Long', entry: 0, stop: 0, target: 0, lot: cfg.lotDefault, result: 'Win', h4Structure: '', notes: '' })
  }, [activeId]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Session CRUD ──
  function createSession(values: SessionFormValues) {
    const s: BacktestSession = {
      id: crypto.randomUUID(),
      name: values.name,
      pair: values.pair,
      timeframe: values.timeframe,
      startingCapital: values.startingCapital,
      leverage: values.leverage,
      createdAt: new Date().toISOString(),
      trades: [],
    }
    setSessions((prev) => [...prev, s])
    setActiveId(s.id)
    setShowNewSession(false)
    sessionForm.reset(SESSION_DEFAULTS)
  }

  function startEditSession(session: BacktestSession) {
    setEditingSessionId(session.id)
    setShowNewSession(false)
    editSessionForm.reset({
      name: session.name,
      pair: session.pair,
      timeframe: session.timeframe,
      startingCapital: session.startingCapital,
      leverage: session.leverage,
    })
  }

  function saveEditSession(values: SessionFormValues) {
    setSessions((prev) =>
      prev.map((s) =>
        s.id !== editingSessionId ? s
        : { ...s, name: values.name, pair: values.pair, timeframe: values.timeframe, startingCapital: values.startingCapital, leverage: values.leverage }
      )
    )
    setEditingSessionId(null)
  }

  function deleteSession(id: string) {
    setSessions((prev) => prev.filter((s) => s.id !== id))
    if (activeId === id) setActiveId(sessions.find((s) => s.id !== id)?.id ?? null)
    if (editingSessionId === id) setEditingSessionId(null)
  }

  // ── Trade CRUD ──
  function submitTrade(values: EntryFormValues) {
    if (!activeSession) return
    const sessionPair = activeSession.pair as Pair
    const pnl = calcPnl(values.entry, values.stop, values.target, values.lot, values.result, sessionPair)
    const resetValues = { direction: 'Long' as const, entry: 0, stop: 0, target: 0, lot: PAIR_CONFIG[sessionPair].lotDefault, result: 'Win' as const, h4Structure: '', notes: '' }

    if (editingTradeId) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id !== activeSession.id ? s
          : { ...s, trades: s.trades.map((t) => t.id !== editingTradeId ? t : { ...t, ...values, pnl }) }
        )
      )
      setEditingTradeId(null)
      entryForm.reset(resetValues)
    } else {
      const entry: BacktestEntry = { id: crypto.randomUUID(), ...values, pnl }
      setSessions((prev) =>
        prev.map((s) => s.id !== activeSession.id ? s : { ...s, trades: [...s.trades, entry] })
      )
      entryForm.reset(resetValues)
    }
  }

  function startEditTrade(trade: BacktestEntry) {
    setEditingTradeId(trade.id)
    entryForm.reset({ direction: trade.direction, entry: trade.entry, stop: trade.stop, target: trade.target, lot: trade.lot, result: trade.result, h4Structure: trade.h4Structure ?? '', notes: trade.notes })
  }

  function cancelEditTrade() {
    setEditingTradeId(null)
    entryForm.reset({ direction: 'Long', entry: 0, stop: 0, target: 0, lot: pairConfig.lotDefault, result: 'Win', h4Structure: '', notes: '' })
  }

  function deleteTrade(tradeId: string) {
    if (!activeSession) return
    setSessions((prev) =>
      prev.map((s) => s.id !== activeSession.id ? s : { ...s, trades: s.trades.filter((t) => t.id !== tradeId) })
    )
    if (editingTradeId === tradeId) cancelEditTrade()
  }

  const stats = activeSession
    ? computeStats(activeSession.trades, activeSession.startingCapital, activeSession.leverage, pair)
    : null

  // Live P&L preview
  const wEntry = entryForm.watch('entry')
  const wStop  = entryForm.watch('stop')
  const wTarget = entryForm.watch('target')
  const wLot   = entryForm.watch('lot')
  const wResult = entryForm.watch('result')
  const previewPnl = (wEntry > 0 && wStop > 0 && wTarget > 0 && wLot > 0)
    ? calcPnl(wEntry, wStop, wTarget, wLot, wResult, pair)
    : null
  const previewRR = (wEntry > 0 && wStop > 0 && wTarget > 0)
    ? (() => { const risk = Math.abs(wStop - wEntry); return risk > 0 ? Math.abs(wTarget - wEntry) / risk : null })()
    : null

  return (
    <div className="space-y-4">
      {/* Session pills */}
      <div className="flex flex-wrap items-center gap-2">
        {sessions.map((s) => (
          <div key={s.id} className="flex items-center gap-0.5">
            <button
              onClick={() => { setActiveId(s.id); setEditingTradeId(null) }}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                activeId === s.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {s.name}
            </button>
            <button
              onClick={() => startEditSession(s)}
              className="rounded p-1 text-muted-foreground hover:text-primary"
              title="Edit session"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => deleteSession(s.id)}
              className="rounded p-1 text-muted-foreground hover:text-destructive"
              title="Delete session"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <Button size="sm" variant="outline" onClick={() => { setShowNewSession((v) => !v); setEditingSessionId(null) }}>
          <PlusCircle className="mr-1 h-3.5 w-3.5" />
          New strategy
        </Button>
      </div>

      {/* New session form */}
      {showNewSession && (
        <Card>
          <CardHeader><CardTitle className="text-base">New strategy session</CardTitle></CardHeader>
          <CardContent>
            <Form {...sessionForm}>
              <form onSubmit={sessionForm.handleSubmit(createSession)} className="space-y-3">
                <SessionFormFields control={sessionForm.control} />
                <div className="flex gap-2">
                  <Button type="submit">Create</Button>
                  <Button type="button" variant="ghost" onClick={() => setShowNewSession(false)}>Cancel</Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {/* Edit session form */}
      {editingSessionId && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Edit strategy session</CardTitle>
              <Button size="sm" variant="ghost" onClick={() => setEditingSessionId(null)}>
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Form {...editSessionForm}>
              <form onSubmit={editSessionForm.handleSubmit(saveEditSession)} className="space-y-3">
                <SessionFormFields control={editSessionForm.control} />
                <div className="flex gap-2">
                  <Button type="submit">Save</Button>
                  <Button type="button" variant="ghost" onClick={() => setEditingSessionId(null)}>Cancel</Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {!activeSession && !showNewSession && !editingSessionId && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Create a strategy session to start backtesting.
        </p>
      )}

      {activeSession && stats && (
        <>
          {/* Stats */}
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-0.5">
                <CardTitle className="text-base">{activeSession.name}</CardTitle>
                <span className="text-xs text-muted-foreground">
                  {activeSession.pair} · {activeSession.timeframe} · Capital ${activeSession.startingCapital.toFixed(0)} · Leverage 1:{activeSession.leverage}
                </span>
              </div>
              {stats.marginCallRisk && (
                <p className="mt-1 rounded-md bg-red-50 px-3 py-1.5 text-xs text-red-600 dark:bg-red-950 dark:text-red-400">
                  ⚠ One or more trades required more margin than your starting capital — margin call would occur at this leverage.
                </p>
              )}
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <StatCard label="Trades" value={String(activeSession.trades.length)} sub={`${stats.wins}W · ${stats.losses}L`} />
              <StatCard label="Win rate" value={`${stats.winRate.toFixed(1)}%`} positive={stats.winRate >= 50} />
              <StatCard label="Total P&L" value={`${stats.totalPnl >= 0 ? '+' : ''}$${stats.totalPnl.toFixed(2)}`} positive={stats.totalPnl >= 0} />
              <StatCard label="Current equity" value={`$${stats.currentEquity.toFixed(2)}`} positive={stats.currentEquity >= activeSession.startingCapital} />
              <StatCard label="All-time high" value={`$${stats.ath.toFixed(2)}`} sub="Peak equity" />
              <StatCard label="Max drawdown" value={`-$${stats.maxDrawdown.toFixed(2)}`} positive={stats.maxDrawdown === 0} />
              <StatCard label="Best trade" value={`+$${stats.bestTrade.toFixed(2)}`} positive={stats.bestTrade > 0} />
              <StatCard label="Worst trade" value={`$${stats.worstTrade.toFixed(2)}`} positive={stats.worstTrade >= 0} />
              {stats.profitFactor !== Infinity && (
                <StatCard label="Profit factor" value={stats.profitFactor.toFixed(2)} sub="Gross profit ÷ gross loss" positive={stats.profitFactor >= 1} />
              )}
              {stats.avgMargin > 0 && (
                <StatCard
                  label="Avg margin/trade"
                  value={`$${stats.avgMargin.toFixed(0)}`}
                  sub={`Max $${stats.maxMargin.toFixed(0)} · 1:${activeSession.leverage}`}
                  positive={stats.maxMargin <= activeSession.startingCapital}
                />
              )}
            </CardContent>
          </Card>

          {/* Trade entry / edit form */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">
                  {editingTradeId ? 'Edit trade' : 'Add simulated trade'}
                </CardTitle>
                {editingTradeId && (
                  <Button size="sm" variant="ghost" onClick={cancelEditTrade}>
                    <X className="mr-1 h-3.5 w-3.5" />
                    Cancel edit
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <Form {...entryForm}>
                <form onSubmit={entryForm.handleSubmit(submitTrade)} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <FormField control={entryForm.control} name="direction" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Direction</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="Long">Long</SelectItem>
                            <SelectItem value="Short">Short</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )} />
                    <FormField control={entryForm.control} name="entry" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Entry</FormLabel>
                        <FormControl>
                          <Input type="number" step={pairConfig.priceStep} placeholder={pairConfig.pricePlaceholder} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={entryForm.control} name="stop" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stop loss</FormLabel>
                        <FormControl>
                          <Input type="number" step={pairConfig.priceStep} placeholder={pairConfig.pricePlaceholder} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={entryForm.control} name="target" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target</FormLabel>
                        <FormControl>
                          <Input type="number" step={pairConfig.priceStep} placeholder={pairConfig.pricePlaceholder} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={entryForm.control} name="lot" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lot size</FormLabel>
                        <FormControl>
                          <Input type="number" step={pairConfig.lotStep} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={entryForm.control} name="result" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Result</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="Win">Win</SelectItem>
                            <SelectItem value="Loss">Loss</SelectItem>
                            <SelectItem value="BE">Break-even</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )} />
                  </div>
                  <FormField control={entryForm.control} name="h4Structure" render={({ field }) => (
                    <FormItem>
                      <FormLabel>H4 Trend &amp; Structure</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Not set" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="none">— Not set —</SelectItem>
                          <SelectItem value="Bullish">Bullish</SelectItem>
                          <SelectItem value="Bearish">Bearish</SelectItem>
                          <SelectItem value="Sideways">Sideways</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                  <FormField control={entryForm.control} name="notes" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (optional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Why did this setup qualify? What did you observe?" className="min-h-[80px] resize-none" {...field} />
                      </FormControl>
                    </FormItem>
                  )} />
                  {(previewPnl !== null || previewRR !== null) && (
                    <div className="flex items-center gap-4 rounded-md border px-3 py-2 text-sm bg-muted/30">
                      {previewRR !== null && (
                        <span className="text-muted-foreground">R:R 1:{previewRR.toFixed(2)}</span>
                      )}
                      {previewPnl !== null && (
                        <span className={`font-semibold ${previewPnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                          Est. P&amp;L {previewPnl >= 0 ? '+' : ''}${previewPnl.toFixed(2)}
                        </span>
                      )}
                    </div>
                  )}
                  <Button type="submit" className="w-full">
                    {editingTradeId ? 'Save changes' : 'Add trade'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Trade list */}
          {activeSession.trades.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Trade log</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {[...activeSession.trades].reverse().map((t) => {
                    const rr = Math.abs(t.target - t.entry) / (Math.abs(t.stop - t.entry) || 1)
                    const margin = calcMargin(t.entry, t.lot, activeSession.leverage, pair)
                    const isEditing = editingTradeId === t.id
                    return (
                      <div key={t.id} className={`flex items-start justify-between gap-2 px-4 py-3 ${isEditing ? 'bg-muted/40' : ''}`}>
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            t.result === 'Win' ? 'bg-green-100 text-green-700' :
                            t.result === 'Loss' ? 'bg-red-100 text-red-600' :
                            'bg-muted text-muted-foreground'
                          }`}>
                            {t.result === 'Win' ? 'W' : t.result === 'Loss' ? 'L' : 'B'}
                          </span>
                          <div className="text-sm min-w-0">
                            <span className={`font-medium ${t.direction === 'Long' ? 'text-green-600' : 'text-red-500'}`}>
                              {t.direction}
                            </span>
                            <span className="ml-2 text-muted-foreground">
                              {t.entry} → SL {t.stop} / TP {t.target}
                            </span>
                            <span className="ml-2 text-xs text-muted-foreground">R:R 1:{rr.toFixed(2)}</span>
                            <span className="ml-2 text-xs text-muted-foreground">· Lot {t.lot} · ~${margin.toFixed(0)} margin</span>
                            {t.h4Structure && t.h4Structure !== 'none' && (
                              <span className={`ml-2 rounded px-1.5 py-0.5 text-xs font-medium ${
                                t.h4Structure === 'Bullish' ? 'bg-green-100 text-green-700' :
                                t.h4Structure === 'Bearish' ? 'bg-red-100 text-red-600' :
                                'bg-yellow-100 text-yellow-700'
                              }`}>H4 {t.h4Structure}</span>
                            )}
                            {t.notes && <p className="mt-0.5 text-xs text-muted-foreground">{t.notes}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className={`text-sm font-semibold ${t.pnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                            {t.pnl >= 0 ? '+' : ''}${t.pnl.toFixed(2)}
                          </span>
                          <button
                            onClick={() => isEditing ? cancelEditTrade() : startEditTrade(t)}
                            className={`rounded p-1 ${isEditing ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}
                            title={isEditing ? 'Cancel edit' : 'Edit trade'}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => deleteTrade(t.id)}
                            className="rounded p-1 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
