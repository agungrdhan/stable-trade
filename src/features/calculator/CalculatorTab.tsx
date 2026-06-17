import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { calculateLotSize, projectMonthly } from '@/lib/calculator'
import { useSettings } from '@/hooks/useSettings'

const lotFormSchema = z.object({
  capital: z.coerce.number().positive(),
  riskPercent: z.coerce.number().positive().max(100),
  stopPips: z.coerce.number().positive(),
})
type LotFormValues = z.infer<typeof lotFormSchema>

const projectionFormSchema = z.object({
  tradesPerMonth: z.coerce.number().positive(),
  winRatePercent: z.coerce.number().min(0).max(100),
  rrRatio: z.coerce.number().positive(),
})
type ProjectionFormValues = z.infer<typeof projectionFormSchema>

export function CalculatorTab() {
  const { settings } = useSettings()
  const [lotResult, setLotResult] = useState<ReturnType<typeof calculateLotSize> | null>(null)
  const [projectionResult, setProjectionResult] = useState<ReturnType<typeof projectMonthly> | null>(
    null
  )

  const lotForm = useForm<LotFormValues>({
    resolver: zodResolver(lotFormSchema) as never,
    defaultValues: {
      capital: settings.capital,
      riskPercent: settings.riskPercent,
      stopPips: 100,
    },
  })

  const projectionForm = useForm<ProjectionFormValues>({
    resolver: zodResolver(projectionFormSchema) as never,
    defaultValues: { tradesPerMonth: 20, winRatePercent: 50, rrRatio: 2 },
  })

  const watchedRiskPercent = lotForm.watch('riskPercent')

  function onSubmitLot(values: LotFormValues) {
    setLotResult(calculateLotSize(values.capital, values.riskPercent, values.stopPips))
  }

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
    </div>
  )
}
