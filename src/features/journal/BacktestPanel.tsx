import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { PlusCircle, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useBacktestSessions } from '@/hooks/useBacktestSessions'
import type { BacktestEntry, BacktestSession } from '@/lib/schemas'

// ─── P&L + margin calculation (same pip model as calculator.ts) ───────────────
const PIP_VALUE_PER_LOT = 10
// XAUUSD: 1 standard lot = 100 oz; margin = (entry × lot × 100) / leverage
const XAUUSD_CONTRACT_SIZE = 100

const LEVERAGE_OPTIONS = [
  { value: 1,   label: '1:1 — No leverage' },
  { value: 10,  label: '1:10' },
  { value: 20,  label: '1:20 — EU retail cap' },
  { value: 50,  label: '1:50' },
  { value: 100, label: '1:100 — Max recommended' },
]

function calcPnl(
  _direction: 'Long' | 'Short',
  entry: number,
  stop: number,
  target: number,
  lot: number,
  result: 'Win' | 'Loss' | 'BE',
): number {
  if (result === 'BE') return 0
  const winDistance = Math.abs(target - entry)
  const lossDistance = Math.abs(stop - entry)
  const pips = result === 'Win' ? winDistance * 100 : lossDistance * 100
  const sign = result === 'Win' ? 1 : -1
  return Math.round(sign * pips * lot * PIP_VALUE_PER_LOT * 100) / 100
}

function calcMargin(entry: number, lot: number, leverage: number): number {
  return (entry * lot * XAUUSD_CONTRACT_SIZE) / leverage
}

// ─── Stats ─────────────────────────────────────────────────────────────────────
function computeStats(trades: BacktestEntry[], startingCapital: number, leverage: number) {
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

  const margins = trades.map((t) => calcMargin(t.entry, t.lot, leverage))
  const avgMargin = margins.length > 0 ? margins.reduce((s, m) => s + m, 0) / margins.length : 0
  const maxMargin = margins.length > 0 ? Math.max(...margins) : 0
  const marginCallRisk = maxMargin > startingCapital

  return { wins, losses, winRate, totalPnl, currentEquity: equity, ath, maxDrawdown, grossProfit, grossLoss, profitFactor, bestTrade, worstTrade, avgMargin, maxMargin, marginCallRisk }
}

// ─── Trade form schema ─────────────────────────────────────────────────────────
const entrySchema = z.object({
  direction: z.enum(['Long', 'Short']),
  entry: z.coerce.number().positive(),
  stop: z.coerce.number().positive(),
  target: z.coerce.number().positive(),
  lot: z.coerce.number().positive(),
  result: z.enum(['Win', 'Loss', 'BE']),
  notes: z.string(),
})
type EntryFormValues = z.infer<typeof entrySchema>

// ─── Session creation form ─────────────────────────────────────────────────────
const sessionSchema = z.object({
  name: z.string().min(1),
  startingCapital: z.coerce.number().positive(),
  leverage: z.coerce.number().positive(),
})
type SessionFormValues = z.infer<typeof sessionSchema>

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
export function BacktestPanel() {
  const { sessions, setSessions } = useBacktestSessions()
  const [activeId, setActiveId] = useState<string | null>(() => sessions[0]?.id ?? null)
  const [showNewSession, setShowNewSession] = useState(false)

  const activeSession = sessions.find((s) => s.id === activeId) ?? null

  // Session creation
  const sessionForm = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema) as never,
    defaultValues: { name: '', startingCapital: 500, leverage: 100 },
  })

  function createSession(values: SessionFormValues) {
    const s: BacktestSession = {
      id: crypto.randomUUID(),
      name: values.name,
      startingCapital: values.startingCapital,
      leverage: values.leverage,
      createdAt: new Date().toISOString(),
      trades: [],
    }
    setSessions((prev) => [...prev, s])
    setActiveId(s.id)
    setShowNewSession(false)
    sessionForm.reset()
  }

  function deleteSession(id: string) {
    setSessions((prev) => prev.filter((s) => s.id !== id))
    if (activeId === id) setActiveId(sessions.find((s) => s.id !== id)?.id ?? null)
  }

  // Trade entry
  const entryForm = useForm<EntryFormValues>({
    resolver: zodResolver(entrySchema) as never,
    defaultValues: { direction: 'Long', entry: 0, stop: 0, target: 0, lot: 0.01, result: 'Win', notes: '' },
  })

  function addTrade(values: EntryFormValues) {
    if (!activeSession) return
    const pnl = calcPnl(values.direction, values.entry, values.stop, values.target, values.lot, values.result)
    const entry: BacktestEntry = { id: crypto.randomUUID(), ...values, pnl }
    setSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? { ...s, trades: [...s.trades, entry] } : s))
    )
    entryForm.reset({ direction: 'Long', entry: 0, stop: 0, target: 0, lot: 0.01, result: 'Win', notes: '' })
  }

  function deleteTrade(tradeId: string) {
    if (!activeSession) return
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id ? { ...s, trades: s.trades.filter((t) => t.id !== tradeId) } : s
      )
    )
  }

  const stats = activeSession ? computeStats(activeSession.trades, activeSession.startingCapital, activeSession.leverage) : null

  return (
    <div className="space-y-4">
      {/* Session selector */}
      <div className="flex flex-wrap items-center gap-2">
        {sessions.map((s) => (
          <div key={s.id} className="flex items-center gap-0.5">
            <button
              onClick={() => setActiveId(s.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                activeId === s.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {s.name}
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
        <Button size="sm" variant="outline" onClick={() => setShowNewSession((v) => !v)}>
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
                <div className="flex flex-wrap gap-3">
                  <FormField control={sessionForm.control} name="name" render={({ field }) => (
                    <FormItem className="flex-1 min-w-[160px]">
                      <FormLabel>Strategy name</FormLabel>
                      <FormControl><Input placeholder="e.g. EMA Pullback" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={sessionForm.control} name="startingCapital" render={({ field }) => (
                    <FormItem className="w-36">
                      <FormLabel>Starting capital ($)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={sessionForm.control} name="leverage" render={({ field }) => (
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
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <div className="flex gap-2">
                  <Button type="submit">Create</Button>
                  <Button type="button" variant="ghost" onClick={() => setShowNewSession(false)}>Cancel</Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {!activeSession && !showNewSession && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Create a strategy session to start backtesting.
        </p>
      )}

      {activeSession && stats && (
        <>
          {/* Stats grid */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-1">
                <CardTitle className="text-base">{activeSession.name}</CardTitle>
                <span className="text-xs text-muted-foreground">
                  Capital: ${activeSession.startingCapital.toFixed(2)} · Leverage 1:{activeSession.leverage}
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
              <StatCard
                label="Total P&L"
                value={`${stats.totalPnl >= 0 ? '+' : ''}$${stats.totalPnl.toFixed(2)}`}
                positive={stats.totalPnl >= 0}
              />
              <StatCard
                label="Current equity"
                value={`$${stats.currentEquity.toFixed(2)}`}
                positive={stats.currentEquity >= activeSession.startingCapital}
              />
              <StatCard label="All-time high" value={`$${stats.ath.toFixed(2)}`} sub="Peak equity" />
              <StatCard
                label="Max drawdown"
                value={`-$${stats.maxDrawdown.toFixed(2)}`}
                positive={stats.maxDrawdown === 0}
              />
              <StatCard
                label="Best trade"
                value={`+$${stats.bestTrade.toFixed(2)}`}
                positive={stats.bestTrade > 0}
              />
              <StatCard
                label="Worst trade"
                value={`$${stats.worstTrade.toFixed(2)}`}
                positive={stats.worstTrade >= 0}
              />
              {stats.profitFactor !== Infinity && (
                <StatCard
                  label="Profit factor"
                  value={stats.profitFactor.toFixed(2)}
                  sub="Gross profit ÷ gross loss"
                  positive={stats.profitFactor >= 1}
                />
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

          {/* Trade entry form */}
          <Card>
            <CardHeader><CardTitle className="text-base">Add simulated trade</CardTitle></CardHeader>
            <CardContent>
              <Form {...entryForm}>
                <form onSubmit={entryForm.handleSubmit(addTrade)} className="space-y-3">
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
                        <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={entryForm.control} name="stop" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stop loss</FormLabel>
                        <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={entryForm.control} name="target" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target</FormLabel>
                        <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={entryForm.control} name="lot" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lot size</FormLabel>
                        <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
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
                  <FormField control={entryForm.control} name="notes" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (optional)</FormLabel>
                      <FormControl><Input placeholder="Why did this setup qualify?" {...field} /></FormControl>
                    </FormItem>
                  )} />
                  <Button type="submit" className="w-full">Add trade</Button>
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
                    const margin = calcMargin(t.entry, t.lot, activeSession.leverage)
                    return (
                      <div key={t.id} className="flex items-start justify-between gap-2 px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                            t.result === 'Win' ? 'bg-green-100 text-green-700' :
                            t.result === 'Loss' ? 'bg-red-100 text-red-600' :
                            'bg-muted text-muted-foreground'
                          }`}>
                            {t.result === 'Win' ? 'W' : t.result === 'Loss' ? 'L' : 'B'}
                          </span>
                          <div className="text-sm">
                            <span className={`font-medium ${t.direction === 'Long' ? 'text-green-600' : 'text-red-500'}`}>
                              {t.direction}
                            </span>
                            <span className="ml-2 text-muted-foreground">
                              {t.entry} → SL {t.stop} / TP {t.target}
                            </span>
                            <span className="ml-2 text-xs text-muted-foreground">R:R 1:{rr.toFixed(2)}</span>
                            <span className="ml-2 text-xs text-muted-foreground">· Lot {t.lot} · ~${margin.toFixed(0)} margin</span>
                            {t.notes && <p className="mt-0.5 text-xs text-muted-foreground">{t.notes}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-sm font-semibold ${t.pnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                            {t.pnl >= 0 ? '+' : ''}${t.pnl.toFixed(2)}
                          </span>
                          <button onClick={() => deleteTrade(t.id)} className="text-muted-foreground hover:text-destructive">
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
