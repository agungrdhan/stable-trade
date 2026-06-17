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
