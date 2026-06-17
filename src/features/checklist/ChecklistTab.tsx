import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { useSignals } from '@/hooks/useSignals'
import { useSettings } from '@/hooks/useSettings'
import { SignalCard } from './SignalCard'
import type { ChartAnalysisItem } from '@/lib/analyze-chart'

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
  const { settings } = useSettings()
  const [preEntryChecked, setPreEntryChecked] = useState<boolean[]>(() =>
    PRE_ENTRY_ITEMS.map(() => false)
  )
  const [activeSignalId, setActiveSignalId] = useState<string | null>(null)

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

  function handleImageRemove(signalId: string) {
    setSignals((prev) =>
      prev.map((signal) => (signal.id === signalId ? { ...signal, imageBase64: null } : signal))
    )
  }

  function handleReset(signalId: string) {
    setSignals((prev) =>
      prev.map((signal) =>
        signal.id !== signalId
          ? signal
          : { ...signal, checklistItems: signal.checklistItems.map((item) => ({ ...item, checked: false })) }
      )
    )
  }

  function handleAutoCheck(signalId: string, items: ChartAnalysisItem[]) {
    setSignals((prev) =>
      prev.map((signal) => {
        if (signal.id !== signalId) return signal
        return {
          ...signal,
          checklistItems: signal.checklistItems.map((item, index) => {
            const result = items.find((r) => r.index === index)
            return result !== undefined ? { ...item, checked: result.met } : item
          }),
        }
      })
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
          apiKey={settings.apiKey}
          isActive={activeSignalId === signal.id}
          onSelect={(id) => setActiveSignalId((prev) => (prev === id ? null : id))}
          onToggleItem={handleToggleItem}
          onImageUpload={handleImageUpload}
          onImageRemove={handleImageRemove}
          onReset={handleReset}
          onAutoCheck={handleAutoCheck}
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
