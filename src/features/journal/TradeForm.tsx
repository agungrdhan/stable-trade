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
    resolver: zodResolver(tradeFormSchema) as never,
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
