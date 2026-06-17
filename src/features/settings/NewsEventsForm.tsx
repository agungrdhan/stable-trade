import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useNewsEvents } from '@/hooks/useNewsEvents'
import { useSettings } from '@/hooks/useSettings'
import type { NewsEvent } from '@/lib/schemas'

export function NewsEventsForm() {
  const { events, setEvents } = useNewsEvents()
  const { settings, setSettings } = useSettings()
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [type, setType] = useState<NewsEvent['type']>('FOMC')

  function addEvent() {
    if (!name || !date || !time) return
    const newEvent: NewsEvent = {
      id: crypto.randomUUID(),
      name,
      datetimeWIB: `${date}T${time}`,
      type,
    }
    setEvents((prev) => [...prev, newEvent])
    setName('')
    setDate('')
    setTime('')
  }

  function removeEvent(id: string) {
    setEvents((prev) => prev.filter((event) => event.id !== id))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>FOMC / CPI events</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-1 text-sm">
          {events.map((event) => (
            <li key={event.id} className="flex items-center justify-between">
              <span>
                {event.name} — {event.datetimeWIB.replace('T', ' ')} WIB ({event.type})
              </span>
              <Button variant="ghost" size="sm" onClick={() => removeEvent(event.id)}>
                Remove
              </Button>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="event-name">Name</Label>
            <Input id="event-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="event-type">Type</Label>
            <Select value={type} onValueChange={(value) => setType(value as NewsEvent['type'])}>
              <SelectTrigger id="event-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="FOMC">FOMC</SelectItem>
                <SelectItem value="CPI">CPI</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="event-date">Date</Label>
            <Input id="event-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="event-time">Time (WIB)</Label>
            <Input id="event-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>
        <Button onClick={addEvent}>Add event</Button>

        <div>
          <Label htmlFor="news-window-minutes">News danger window (± minutes)</Label>
          <Input
            id="news-window-minutes"
            type="number"
            min="1"
            value={settings.newsWindowMinutes}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, newsWindowMinutes: Number(e.target.value) }))
            }
            className="w-24"
          />
          <p className="text-xs text-muted-foreground">
            Applies to both the automatic NFP window and every manual event above.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
