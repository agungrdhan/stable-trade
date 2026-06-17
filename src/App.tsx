import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatusBar } from '@/components/StatusBar'
import { DashboardTab } from '@/features/dashboard/DashboardTab'
import { ChecklistTab } from '@/features/checklist/ChecklistTab'
import { CalculatorTab } from '@/features/calculator/CalculatorTab'
import { JournalTab } from '@/features/journal/JournalTab'
import { SettingsTab } from '@/features/settings/SettingsTab'

const DISCLAIMER =
  'This application is a discipline & record-keeping aid, not financial advice and not a signal provider. All trading decisions are yours. Trading XAUUSD with leverage is high-risk; most retail traders lose money. Use only funds you can afford to lose entirely.'

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <StatusBar />
      <main className="mx-auto max-w-3xl p-4">
        <Tabs defaultValue="dashboard">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="checklist">Checklist</TabsTrigger>
            <TabsTrigger value="calculator">Calculator</TabsTrigger>
            <TabsTrigger value="journal">Journal</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="dashboard">
            <DashboardTab />
          </TabsContent>
          <TabsContent value="checklist">
            <ChecklistTab />
          </TabsContent>
          <TabsContent value="calculator">
            <CalculatorTab />
          </TabsContent>
          <TabsContent value="journal">
            <JournalTab />
          </TabsContent>
          <TabsContent value="settings">
            <SettingsTab />
          </TabsContent>
        </Tabs>
        <p className="mt-8 text-xs text-muted-foreground">{DISCLAIMER}</p>
      </main>
    </div>
  )
}

export default App
