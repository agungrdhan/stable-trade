import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { Loader2, Sparkles } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import type { Signal } from '@/lib/schemas'
import { analyzeChart } from '@/lib/analyze-chart'
import type { ChartAnalysisItem } from '@/lib/analyze-chart'

interface SignalCardProps {
  signal: Signal
  apiKey: string
  onToggleItem: (signalId: string, itemIndex: number) => void
  onImageUpload: (signalId: string, base64: string) => void
  onAutoCheck: (signalId: string, items: ChartAnalysisItem[]) => void
}

export function SignalCard({ signal, apiKey, onToggleItem, onImageUpload, onAutoCheck }: SignalCardProps) {
  const [analyzing, setAnalyzing] = useState(false)
  const [summary, setSummary] = useState<string | null>(null)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImageUpload(signal.id, reader.result)
        setSummary(null)
        setSuggestions([])
        setError(null)
      }
    }
    reader.readAsDataURL(file)
  }

  async function handleAnalyze() {
    if (!signal.imageBase64 || !apiKey) return
    setAnalyzing(true)
    setError(null)
    setSummary(null)
    setSuggestions([])
    try {
      const result = await analyzeChart(apiKey, signal.imageBase64, signal.checklistItems.map((i) => i.text))
      onAutoCheck(signal.id, result.items)
      setSummary(result.summary)
      setSuggestions(result.items.filter((r) => !r.met && r.suggestion).map((r) => r.suggestion))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed')
    } finally {
      setAnalyzing(false)
    }
  }

  const canAnalyze = !!signal.imageBase64 && !!apiKey

  return (
    <Card>
      <CardHeader>
        <CardTitle>{signal.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {signal.imageBase64 ? (
          <img src={signal.imageBase64} alt={signal.name} className="max-h-48 w-full rounded border object-contain" />
        ) : (
          <p className="text-sm text-muted-foreground">No reference image yet.</p>
        )}

        <div className="flex items-center gap-2">
          <input type="file" accept="image/*" onChange={handleFileChange} className="flex-1 text-sm" />
          {canAnalyze && (
            <Button size="sm" variant="outline" onClick={handleAnalyze} disabled={analyzing}>
              {analyzing ? (
                <>
                  <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                  Analyzing…
                </>
              ) : (
                <>
                  <Sparkles className="mr-1 h-3 w-3" />
                  Analyze chart
                </>
              )}
            </Button>
          )}
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {summary && (
          <div className="rounded-md bg-muted px-3 py-2 text-sm">
            <p className="font-medium">AI analysis</p>
            <p className="text-muted-foreground">{summary}</p>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Suggestions</p>
            <ul className="space-y-1">
              {suggestions.map((s, i) => (
                <li key={i} className="text-sm text-amber-600 dark:text-amber-400">
                  • {s}
                </li>
              ))}
            </ul>
          </div>
        )}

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
