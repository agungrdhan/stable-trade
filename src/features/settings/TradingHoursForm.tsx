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
