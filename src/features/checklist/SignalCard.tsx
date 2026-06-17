import { useState, useRef, useEffect } from 'react'
import type { DragEvent } from 'react'
import { Loader2, UploadCloud, X, RefreshCw, Sparkles, Clipboard, RotateCcw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import type { Signal } from '@/lib/schemas'
import { analyzeChart } from '@/lib/analyze-chart'
import type { ChartAnalysisItem } from '@/lib/analyze-chart'

interface SignalCardProps {
  signal: Signal
  apiKey: string
  isActive: boolean
  onSelect: (signalId: string) => void
  onToggleItem: (signalId: string, itemIndex: number) => void
  onImageUpload: (signalId: string, base64: string) => void
  onImageRemove: (signalId: string) => void
  onReset: (signalId: string) => void
  onAutoCheck: (signalId: string, items: ChartAnalysisItem[]) => void
}

export function SignalCard({
  signal, apiKey, isActive,
  onSelect, onToggleItem, onImageUpload, onImageRemove, onReset, onAutoCheck,
}: SignalCardProps) {
  const [analyzing, setAnalyzing] = useState(false)
  const [summary, setSummary] = useState<string | null>(null)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Keep loadFile stable in a ref so the paste listener never goes stale
  const loadFileRef = useRef<(file: File) => void>(() => {})

  async function runAnalysis(imageBase64: string) {
    if (!apiKey) return
    setAnalyzing(true)
    setError(null)
    setSummary(null)
    setSuggestions([])
    try {
      const result = await analyzeChart(apiKey, imageBase64, signal.checklistItems.map((i) => i.text))
      onAutoCheck(signal.id, result.items)
      setSummary(result.summary)
      setSuggestions(result.items.filter((r) => !r.met && r.suggestion).map((r) => r.suggestion))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed')
    } finally {
      setAnalyzing(false)
    }
  }

  function loadFile(file: File) {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const base64 = reader.result
        onImageUpload(signal.id, base64)
        setSummary(null)
        setSuggestions([])
        setError(null)
        if (apiKey) runAnalysis(base64)
      }
    }
    reader.readAsDataURL(file)
  }

  // Sync the ref every render so paste listener always calls the latest version
  loadFileRef.current = loadFile

  // Paste listener — only active when this card is selected
  useEffect(() => {
    if (!isActive) return
    function handlePaste(e: ClipboardEvent) {
      const items = [...(e.clipboardData?.items ?? [])]
      const imageItem = items.find((item) => item.type.startsWith('image/'))
      if (!imageItem) return
      const file = imageItem.getAsFile()
      if (file) loadFileRef.current(file)
    }
    document.addEventListener('paste', handlePaste)
    return () => document.removeEventListener('paste', handlePaste)
  }, [isActive])

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file) loadFile(file)
  }

  function handleRemove() {
    onImageRemove(signal.id)
    setSummary(null)
    setSuggestions([])
    setError(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  function handleReset() {
    onReset(signal.id)
    setSummary(null)
    setSuggestions([])
    setError(null)
  }

  const hasAnyState = summary !== null || suggestions.length > 0 || error !== null
    || signal.checklistItems.some((i) => i.checked)

  return (
    <Card
      className={`cursor-pointer transition-all ${
        isActive ? 'ring-2 ring-primary shadow-md' : 'hover:ring-1 hover:ring-muted-foreground/30'
      }`}
      onClick={() => onSelect(signal.id)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex-1">{signal.name}</CardTitle>
          <div className="flex items-center gap-1.5">
            {isActive && (
              <span className="flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                <Clipboard className="h-3 w-3" />
                Paste ready
              </span>
            )}
            {hasAnyState && (
              <Button
                size="sm"
                variant="ghost"
                className="h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-destructive"
                onClick={(e) => { e.stopPropagation(); handleReset() }}
                title="Reset checklist and analysis"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {signal.imageBase64 ? (
          <div className="relative">
            <img
              src={signal.imageBase64}
              alt={signal.name}
              className="max-h-56 w-full rounded-lg border object-contain"
            />
            <div className="absolute right-2 top-2 flex gap-1">
              {apiKey && (
                <Button
                  size="icon"
                  variant="secondary"
                  className="h-7 w-7 opacity-80 hover:opacity-100"
                  onClick={(e) => { e.stopPropagation(); runAnalysis(signal.imageBase64!) }}
                  disabled={analyzing}
                  title="Re-analyze"
                >
                  {analyzing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                </Button>
              )}
              <Button
                size="icon"
                variant="secondary"
                className="h-7 w-7 opacity-80 hover:opacity-100"
                onClick={(e) => { e.stopPropagation(); handleRemove() }}
                title="Remove image"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
            {analyzing && (
              <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/40">
                <div className="flex items-center gap-2 rounded-md bg-black/70 px-3 py-2 text-sm text-white">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing chart…
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            onClick={(e) => { e.stopPropagation(); inputRef.current?.click() }}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed py-8 transition-colors ${
              dragging
                ? 'border-primary bg-primary/5'
                : isActive
                  ? 'border-primary/50 bg-primary/5'
                  : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/40'
            }`}
          >
            <UploadCloud className="mb-2 h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium text-muted-foreground">
              {isActive ? 'Drop, click, or Paste (⌘V / Ctrl+V)' : 'Drop chart here or click to browse'}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground/60">PNG, JPG, WebP</p>
            {!apiKey && (
              <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                Add your API key in Settings to enable auto-analysis
              </p>
            )}
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) loadFile(f) }}
          className="hidden"
        />

        {apiKey && signal.imageBase64 && !analyzing && !summary && !error && (
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => { e.stopPropagation(); runAnalysis(signal.imageBase64!) }}
            className="w-full"
          >
            <Sparkles className="mr-1 h-3 w-3" />
            Analyze chart
          </Button>
        )}

        {!apiKey && signal.imageBase64 && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            Add your API key in Settings to analyze this chart.
          </p>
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
                <li key={i} className="text-sm text-amber-600 dark:text-amber-400">• {s}</li>
              ))}
            </ul>
          </div>
        )}

        <ul className="space-y-2" onClick={(e) => e.stopPropagation()}>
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
