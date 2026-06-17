import { CapitalRiskForm } from './CapitalRiskForm'
import { NewsEventsForm } from './NewsEventsForm'
import { TradingHoursForm } from './TradingHoursForm'

export function SettingsTab() {
  return (
    <div className="space-y-4 py-4">
      <CapitalRiskForm />
      <TradingHoursForm />
      <NewsEventsForm />
    </div>
  )
}
