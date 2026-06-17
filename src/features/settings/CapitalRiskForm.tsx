import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useSettings } from '@/hooks/useSettings'

export function CapitalRiskForm() {
  const { settings, setSettings } = useSettings()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Capital & risk defaults</CardTitle>
      </CardHeader>
      <CardContent className="flex gap-4">
        <div>
          <Label htmlFor="capital">Capital ($)</Label>
          <Input
            id="capital"
            type="number"
            value={settings.capital}
            onChange={(e) => setSettings((prev) => ({ ...prev, capital: Number(e.target.value) }))}
          />
        </div>
        <div>
          <Label htmlFor="risk-percent">Risk per trade (%)</Label>
          <Input
            id="risk-percent"
            type="number"
            value={settings.riskPercent}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, riskPercent: Number(e.target.value) }))
            }
          />
          {settings.riskPercent > 3 && (
            <p className="text-sm text-destructive">Warning: risking more than 3% per trade is high.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
