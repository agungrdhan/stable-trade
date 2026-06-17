import { useState, useRef } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { Loader2, Sparkles, UploadCloud } from 'lucide-react'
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
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function loadFile(file: File) {
    if (!file.type.startsWith('image/')) return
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

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) loadFile(file)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file) loadFile(file)
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(true)
  }

  function handleDragLeave() {
    setDragging(false)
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
        {/* Drop zone */}
        <div
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
            dragging
              ? 'border-primary bg-primary/5'
              : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/40'
          } ${signal.imageBase64 ? 'p-1' : 'py-6'}`}
        >
          {signal.imageBase64 ? (
            <img
              src={signal.imageBase64}
              alt={signal.name}
              className="max-h-48 w-full rounded object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 text-muted-foreground">
              <UploadCloud className="h-7 w-7" />
              <p className="text-sm font-medium">Drop chart here or click to browse</p>
              <p className="text-xs">PNG, JPG, WebP</p>
            </div>
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

        {canAnalyze && (
          <Button size="sm" variant="outline" onClick={handleAnalyze} disabled={analyzing} className="w-full">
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
