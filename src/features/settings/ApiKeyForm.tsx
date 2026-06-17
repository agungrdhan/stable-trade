import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useSettings } from '@/hooks/useSettings'

export function ApiKeyForm() {
  const { settings, setSettings } = useSettings()
  const [show, setShow] = useState(false)

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI chart analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Label htmlFor="api-key">Anthropic API key</Label>
        <div className="flex gap-2">
          <Input
            id="api-key"
            type={show ? 'text' : 'password'}
            value={settings.apiKey}
            placeholder="sk-ant-api03-..."
            onChange={(e) => setSettings((prev) => ({ ...prev, apiKey: e.target.value }))}
          />
          <Button variant="outline" size="icon" type="button" onClick={() => setShow((s) => !s)}>
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Stored in your browser only. Used to analyze chart screenshots on the Checklist tab.
        </p>
      </CardContent>
    </Card>
  )
}
